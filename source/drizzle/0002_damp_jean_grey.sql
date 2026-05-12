CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`venueId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`eventType` enum('Tournament','Free Play Night','Special Event') NOT NULL,
	`startTime` timestamp NOT NULL,
	`recurring` varchar(32),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`venueId` int NOT NULL,
	`userId` int,
	`authorName` varchar(128) NOT NULL,
	`rating` int NOT NULL,
	`comment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `venues` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`name` varchar(255) NOT NULL,
	`region` varchar(64) NOT NULL,
	`city` varchar(128) NOT NULL,
	`state` varchar(8) NOT NULL DEFAULT 'CA',
	`address` text NOT NULL,
	`lat` decimal(10,6) NOT NULL,
	`lng` decimal(10,6) NOT NULL,
	`phone` varchar(32) DEFAULT '',
	`website` varchar(512) DEFAULT '',
	`agePolicy` enum('All Ages','21+','Mixed') NOT NULL,
	`venueType` varchar(64) NOT NULL,
	`hours` text,
	`foodOnsite` int NOT NULL DEFAULT 0,
	`pinballFocus` int NOT NULL DEFAULT 0,
	`freePlay` int NOT NULL DEFAULT 0,
	`freePlayNotes` text,
	`highlights` text,
	`games` json DEFAULT ('[]'),
	`active` int NOT NULL DEFAULT 1,
	`featured` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `venues_id` PRIMARY KEY(`id`),
	CONSTRAINT `venues_slug_unique` UNIQUE(`slug`)
);
