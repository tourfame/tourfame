ALTER TABLE `agencies` ADD `autoUpdate` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `agencies` ADD `lastScraped` timestamp;