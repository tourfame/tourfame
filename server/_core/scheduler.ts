import cron from "node-cron";
import { getAllScrapeJobs, updateScrapeJob } from "../db";
import { executeScrapeJob } from "../routers/admin";

/**
 * Scheduler for automatic scrape job execution
 * Checks every hour for jobs that need to be executed (24 hours since last execution)
 */
export function startScheduler() {
  console.log("[Scheduler] Starting automatic scrape job scheduler...");

  // Run every hour at minute 0
  cron.schedule("0 * * * *", async () => {
    console.log("[Scheduler] Checking for jobs to execute...");

    try {
      const jobs = await getAllScrapeJobs(1000); // Get all jobs
      const now = new Date();

      for (const job of jobs) {
        // Skip if schedule is disabled
        if (!job.scheduleEnabled) {
          continue;
        }

        // Skip if job is currently processing
        if (job.status === "processing") {
          continue;
        }

        // Check if job needs execution
        const shouldExecute = !job.lastExecutedAt || 
          (now.getTime() - new Date(job.lastExecutedAt).getTime()) >= 24 * 60 * 60 * 1000;

        if (shouldExecute) {
          console.log(`[Scheduler] Executing job #${job.id}: ${job.name}`);
          
          try {
            // Execute the scrape job
            await executeScrapeJob(job.id);
            
            // Update execution timestamps
            const nextExecution = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            await updateScrapeJob(job.id, {
              lastExecutedAt: now,
              nextExecutionAt: nextExecution,
            });
            
            console.log(`[Scheduler] Job #${job.id} completed. Next execution: ${nextExecution.toISOString()}`);
          } catch (error) {
            console.error(`[Scheduler] Error executing job #${job.id}:`, error);
            await updateScrapeJob(job.id, {
              status: "failed",
              errorMessage: error instanceof Error ? error.message : "Unknown error",
            });
          }
        }
      }
    } catch (error) {
      console.error("[Scheduler] Error in scheduler:", error);
    }
  });

  console.log("[Scheduler] Scheduler started. Will check for jobs every hour.");
}
