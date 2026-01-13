import { removeDuplicateTours } from "./db";

async function test() {
  console.log("Testing removeDuplicateTours...");
  const deletedCount = await removeDuplicateTours();
  console.log(`Deleted ${deletedCount} duplicate tours`);
  process.exit(0);
}

test().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
