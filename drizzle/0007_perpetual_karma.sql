ALTER TABLE `scrape_jobs` ADD `scheduleEnabled` boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `scrape_jobs` ADD `lastExecutedAt` timestamp;--> statement-breakpoint
ALTER TABLE `scrape_jobs` ADD `nextExecutionAt` timestamp;