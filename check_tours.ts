import { db } from "./server/db";
import { tours } from "./drizzle/schema";

async function checkTours() {
  const allTours = await db.select().from(tours);
  console.log(`資料庫中共有 ${allTours.length} 個旅行團`);
  
  if (allTours.length > 0) {
    console.log("\n前 3 個旅行團：");
    allTours.slice(0, 3).forEach((tour, index) => {
      console.log(`${index + 1}. ${tour.title} - ${tour.destination} - HK$${tour.price}`);
    });
  }
}

checkTours().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});
