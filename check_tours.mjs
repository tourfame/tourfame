import { drizzle } from "drizzle-orm/mysql2";
import { tours, agencies } from "./drizzle/schema.js";
import { eq, like, or } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL);

// Get all tours with title containing "巴爾幹"
const result = await db
  .select({
    id: tours.id,
    title: tours.title,
    destination: tours.destination,
    agencyName: agencies.name,
    days: tours.days,
    nights: tours.nights,
    status: tours.status,
  })
  .from(tours)
  .leftJoin(agencies, eq(tours.agencyId, agencies.id))
  .where(eq(tours.status, "active"))
  .limit(5);

console.log("All active tours (first 5):");
console.log(JSON.stringify(result, null, 2));

// Try searching with keyword
const searchResult = await db
  .select({
    id: tours.id,
    title: tours.title,
    destination: tours.destination,
    agencyName: agencies.name,
  })
  .from(tours)
  .leftJoin(agencies, eq(tours.agencyId, agencies.id))
  .where(
    or(
      like(tours.title, "%巴爾幹%"),
      like(tours.destination, "%巴爾幹%"),
      like(agencies.name, "%巴爾幹%")
    )
  )
  .limit(10);

console.log("\n\nSearch results for '巴爾幹':");
console.log(JSON.stringify(searchResult, null, 2));

process.exit(0);
