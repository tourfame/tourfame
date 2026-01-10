import { and, asc, desc, eq, gte, like, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { users, tours, agencies, scrapeJobs } from "../drizzle/schema";
import bcrypt from "bcryptjs";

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

// ==================== User Authentication ====================

export async function createUser(data: {
  email: string;
  password: string;
  name?: string;
  role?: "user" | "admin";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, 10);

  const result = await db.insert(users).values({
    email: data.email,
    password: hashedPassword,
    name: data.name || null,
    role: data.role || "user",
  });

  return result;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return result[0] || null;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  return result[0] || null;
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return await bcrypt.compare(plainPassword, hashedPassword);
}

export async function updateUserLastSignIn(userId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(users)
    .set({ lastSignedIn: new Date() })
    .where(eq(users.id, userId));
}

// ==================== Tour Queries ====================

export async function getFeaturedTours(limit: number = 6) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(tours)
    .where(eq(tours.status, "active"))
    .orderBy(desc(tours.rating))
    .limit(limit);
}

export async function getNoShoppingTours(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(tours)
    .where(and(eq(tours.isNoShopping, true), eq(tours.status, "active")))
    .orderBy(desc(tours.rating))
    .limit(limit);
}

export async function searchTours(params: {
  destination?: string;
  minPrice?: number;
  maxPrice?: number;
  minDays?: number;
  maxDays?: number;
  tourType?: string;
  sortBy?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { tours: [], total: 0 };

  const conditions = [eq(tours.status, "active")];

  if (params.destination) {
    conditions.push(like(tours.destination, `%${params.destination}%`));
  }

  if (params.minPrice !== undefined) {
    conditions.push(gte(sql`CAST(${tours.price} AS DECIMAL)`, params.minPrice));
  }

  if (params.maxPrice !== undefined) {
    conditions.push(lte(sql`CAST(${tours.price} AS DECIMAL)`, params.maxPrice));
  }

  if (params.minDays !== undefined) {
    conditions.push(gte(tours.days, params.minDays));
  }

  if (params.maxDays !== undefined) {
    conditions.push(lte(tours.days, params.maxDays));
  }

  if (params.tourType) {
    conditions.push(eq(tours.tourType, params.tourType as any));
  }

  let orderBy: any = desc(tours.createdAt);
  if (params.sortBy === "price_asc") {
    orderBy = asc(sql`CAST(${tours.price} AS DECIMAL)`);
  } else if (params.sortBy === "price_desc") {
    orderBy = desc(sql`CAST(${tours.price} AS DECIMAL)`);
  } else if (params.sortBy === "rating") {
    orderBy = desc(tours.rating);
  } else if (params.sortBy === "popularity") {
    orderBy = desc(tours.viewCount);
  }

  const whereClause = and(...conditions);

  const [toursResult, countResult] = await Promise.all([
    db
      .select()
      .from(tours)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(params.limit || 20)
      .offset(params.offset || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(tours)
      .where(whereClause),
  ]);

  return {
    tours: toursResult,
    total: Number(countResult[0]?.count || 0),
  };
}

export async function getTourById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(tours)
    .where(eq(tours.id, id))
    .limit(1);

  return result[0] || null;
}

export async function incrementTourViewCount(tourId: number) {
  const db = await getDb();
  if (!db) return;

  await db
    .update(tours)
    .set({ viewCount: sql`${tours.viewCount} + 1` })
    .where(eq(tours.id, tourId));
}

// ==================== Agency Queries ====================
// (Moved to Agency Management section below)

// ==================== Scrape Job Queries ====================

export async function createScrapeJob(data: {
  name: string;
  url: string;
  category?: "asia" | "long_haul" | "china_long_haul" | "guangdong";
  agencyId?: number;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Set next execution to 24 hours from now
  const now = new Date();
  const nextExecution = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const result = await db.insert(scrapeJobs).values({
    name: data.name,
    url: data.url,
    category: data.category || "asia",
    agencyId: data.agencyId,
    createdBy: data.createdBy,
    status: "pending",
    scheduleEnabled: true,
    nextExecutionAt: nextExecution,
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
    name?: string;
    url?: string;
    category?: "asia" | "long_haul" | "china_long_haul" | "guangdong";
    status?: "pending" | "processing" | "completed" | "failed";
    toursFound?: number;
    toursImported?: number;
    errorMessage?: string;
    rawData?: string;
    scheduleEnabled?: boolean;
    lastExecutedAt?: Date;
    nextExecutionAt?: Date;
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

export async function deleteScrapeJob(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(scrapeJobs).where(eq(scrapeJobs.id, id));
}


// ==================== Agency Management ====================

export async function getAllAgencies() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(agencies).orderBy(desc(agencies.createdAt));
}

export async function getAgencyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(agencies).where(eq(agencies.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAgency(data: {
  name: string;
  nameEn?: string;
  logo?: string;
  website?: string;
  phone?: string;
  email?: string;
  affiliateUrl?: string;
  autoUpdate?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(agencies).values(data);
  return result;
}

export async function updateAgency(id: number, data: Partial<{
  name: string;
  nameEn: string | null;
  logo: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  affiliateUrl: string | null;
  autoUpdate: number;
  lastScraped: Date | null;
}>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(agencies).set(data).where(eq(agencies.id, id));
}

export async function deleteAgency(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(agencies).where(eq(agencies.id, id));
}

export async function getAgenciesWithAutoUpdate() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(agencies).where(eq(agencies.autoUpdate, 1));
}
