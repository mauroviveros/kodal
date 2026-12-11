CREATE TABLE `medals` (
	`slug` text PRIMARY KEY NOT NULL,
	`status` text DEFAULT 'unclaimed' NOT NULL,
	`batch` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
