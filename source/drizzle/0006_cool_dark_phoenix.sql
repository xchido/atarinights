CREATE TABLE `ogImages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entityType` varchar(32) NOT NULL,
	`entitySlug` varchar(255) NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`imageUrl` varchar(512) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ogImages_id` PRIMARY KEY(`id`)
);
