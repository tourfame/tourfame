/**
 * Cron job scheduler
 * Schedules recurring tasks using node-cron
 */

import cron from "node-cron";
import { runRemoveDuplicates } from "../cron/removeDuplicates";

/**
 * Schedule daily removal of duplicate tours at 00:00 (midnight)
 * Cron expression: "0 0 * * *" means:
 * - Minute: 0
 * - Hour: 0 (midnight)
 * - Day of month: * (every day)
 * - Month: * (every month)
 * - Day of week: * (every day of the week)
 */
export function scheduleRemoveDuplicates() {
  // Run every day at 00:00 (midnight)
  cron.schedule("0 0 * * *", async () => {
    console.log("[Scheduler] Running daily duplicate removal at 00:00");
    await runRemoveDuplicates();
  }, {
    timezone: "Asia/Hong_Kong" // Use Hong Kong timezone
  });

  console.log("[Scheduler] Daily duplicate removal scheduled at 00:00 (Asia/Hong_Kong)");
}
