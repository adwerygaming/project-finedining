ALTER TABLE `payments` MODIFY COLUMN `metode` enum('cash','qris','card') NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `status_order` enum('draft','scheduled','cooking','served','completed','cancelled') DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE `payments` ADD `timestamp_bayar` timestamp;