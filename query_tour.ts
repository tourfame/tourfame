import { drizzle } from 'drizzle-orm/mysql2';
import { eq } from 'drizzle-orm';
import { tours, agencies } from './drizzle/schema';
import * as dotenv from 'dotenv';

dotenv.config();

const db = drizzle(process.env.DATABASE_URL!);

async function queryTour() {
  // Query tour with ID 330021
  const result = await db
    .select({
      id: tours.id,
      title: tours.title,
      destination: tours.destination,
      agencyId: tours.agencyId,
      agencyName: agencies.name,
    })
    .from(tours)
    .leftJoin(agencies, eq(tours.agencyId, agencies.id))
    .where(eq(tours.id, 330021));

  console.log('Tour 330021 Details:');
  console.log(JSON.stringify(result[0], null, 2));
}

queryTour().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
