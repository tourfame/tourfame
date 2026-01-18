import { bulkDeleteUsers } from "./server/db.ts";

// Test with a small batch first
const testUserIds = [999999, 999998, 999997]; // Non-existent IDs for testing

try {
  console.log("Testing bulk delete with IDs:", testUserIds);
  await bulkDeleteUsers(testUserIds);
  console.log("✅ Bulk delete completed successfully");
} catch (error) {
  console.error("❌ Bulk delete failed:", error.message);
  console.error("Full error:", error);
}

process.exit(0);
