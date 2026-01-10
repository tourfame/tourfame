import { and, asc, desc, eq, gte, like, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, tours, agencies, scrapeJobs } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

// ==================== Tour Queries ====================

export async function getFeaturedTours(limit: number = 6) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      id: tours.id,
      title: tours.title,
      destination: tours.destination,
      days: tours.days,
      nights: tours.nights,
      price: tours.price,
      originalPrice: tours.originalPrice,
      rating: tours.rating,
      reviewCount: tours.reviewCount,
      availableSeats: tours.availableSeats,
      isNoShopping: tours.isNoShopping,
      isVerified: tours.isVerified,
      tourType: tours.tourType,
      departureDate: tours.departureDate,
      agencyId: tours.agencyId,
      agencyName: agencies.name,
    })
    .from(tours)
    .leftJoin(agencies, eq(tours.agencyId, agencies.id))
    .where(eq(tours.status, "active"))
    .orderBy(desc(tours.rating), desc(tours.reviewCount))
    .limit(limit);

  return result;
}

export async function getNoShoppingTours(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .select({
      id: tours.id,
      title: tours.title,
      destination: tours.destination,
      days: tours.days,
      nights: tours.nights,
      price: tours.price,
      originalPrice: tours.originalPrice,
      rating: tours.rating,
      reviewCount: tours.reviewCount,
      availableSeats: tours.availableSeats,
      isNoShopping: tours.isNoShopping,
      isVerified: tours.isVerified,
      tourType: tours.tourType,
      departureDate: tours.departureDate,
      agencyId: tours.agencyId,
      agencyName: agencies.name,
    })
    .from(tours)
    .leftJoin(agencies, eq(tours.agencyId, agencies.id))
    .where(and(eq(tours.status, "active"), eq(tours.isNoShopping, true)))
    .orderBy(desc(tours.rating), desc(tours.reviewCount))
    .limit(limit);

  return result;
}

interface SearchToursParams {
  destination?: string;
  tourType?: string;
  minPrice?: number;
  maxPrice?: number;
  minDays?: number;
  maxDays?: number;
  isNoShopping?: boolean;
  sortBy?: "price_asc" | "price_desc" | "rating" | "popularity";
  limit?: number;
  offset?: number;
}

export async function searchTours(params: SearchToursParams) {
  const db = await getDb();
  if (!db) return { tours: [], total: 0 };

  const {
    destination,
    tourType,
    minPrice,
    maxPrice,
    minDays,
    maxDays,
    isNoShopping,
    sortBy = "rating",
    limit = 20,
    offset = 0,
  } = params;

  // Build where conditions
  const conditions = [eq(tours.status, "active")];

  if (destination) {
    conditions.push(like(tours.destination, `%${destination}%`));
  }

  if (tourType) {
    conditions.push(eq(tours.tourType, tourType as any));
  }

  if (minPrice !== undefined) {
    conditions.push(gte(tours.price, minPrice.toString()));
  }

  if (maxPrice !== undefined) {
    conditions.push(lte(tours.price, maxPrice.toString()));
  }

  if (minDays !== undefined) {
    conditions.push(gte(tours.days, minDays));
  }

  if (maxDays !== undefined) {
    conditions.push(lte(tours.days, maxDays));
  }

  if (isNoShopping !== undefined) {
    conditions.push(eq(tours.isNoShopping, isNoShopping));
  }

  // Build order by
  let orderByClause;
  switch (sortBy) {
    case "price_asc":
      orderByClause = asc(tours.price);
      break;
    case "price_desc":
      orderByClause = desc(tours.price);
      break;
    case "popularity":
      orderByClause = desc(tours.reviewCount);
      break;
    case "rating":
    default:
      orderByClause = desc(tours.rating);
      break;
  }

  // Get total count
  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(tours)
    .where(and(...conditions));

  const total = countResult[0]?.count || 0;

  // Get tours
  const result = await db
    .select({
      id: tours.id,
      title: tours.title,
      destination: tours.destination,
      days: tours.days,
      nights: tours.nights,
      price: tours.price,
      originalPrice: tours.originalPrice,
      rating: tours.rating,
      reviewCount: tours.reviewCount,
      availableSeats: tours.availableSeats,
      isNoShopping: tours.isNoShopping,
      isVerified: tours.isVerified,
      tourType: tours.tourType,
      departureDate: tours.departureDate,
      agencyId: tours.agencyId,
      agencyName: agencies.name,
    })
    .from(tours)
    .leftJoin(agencies, eq(tours.agencyId, agencies.id))
    .where(and(...conditions))
    .orderBy(orderByClause)
    .limit(limit)
    .offset(offset);

  return { tours: result, total };
}

export async function getTourById(tourId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      tour: tours,
      agency: agencies,
    })
    .from(tours)
    .leftJoin(agencies, eq(tours.agencyId, agencies.id))
    .where(eq(tours.id, tourId))
    .limit(1);

  if (result.length === 0) return null;

  return {
    ...result[0].tour,
    agency: result[0].agency,
  };
}

// ==================== Agency Queries ====================

export async function getAllAgencies() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(agencies);
}

// ==================== Scrape Job Queries ====================

export async function createScrapeJob(data: {
  url: string;
  agencyId?: number;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(scrapeJobs).values({
    url: data.url,
    agencyId: data.agencyId,
    createdBy: data.createdBy,
    status: "pending",
  });

  return result;
}

export async function getScrapeJobById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(scrapeJobs)
    .where(eq(scrapeJobs.id, id))
    .limit(1);

  return result[0] || null;
}

export async function getAllScrapeJobs(limit: number = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(scrapeJobs)
    .orderBy(desc(scrapeJobs.createdAt))
    .limit(limit);
}

export async function updateScrapeJob(
  id: number,
  data: {
    status?: "pending" | "processing" | "completed" | "failed";
    toursFound?: number;
    toursImported?: number;
    errorMessage?: string;
    rawData?: string;
    completedAt?: Date;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(scrapeJobs).set(data).where(eq(scrapeJobs.id, id));
}

// ==================== Bulk Tour Insert ====================

export async function bulkInsertTours(toursData: any[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (toursData.length === 0) return;

  await db.insert(tours).values(toursData);
}
