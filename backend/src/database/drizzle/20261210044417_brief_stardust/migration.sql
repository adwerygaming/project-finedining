ALTER TABLE `roles` MODIFY COLUMN `nama_role` enum('customer','admin','receptionist') NOT NULL;--> statement-breakpoint
ALTER TABLE `audit_logs` MODIFY COLUMN `sumber_app` enum('web','mobile','admin','api') NOT NULL;--> statement-breakpoint
ALTER TABLE `ingredients` MODIFY COLUMN `satuan` enum('g','kg','ml','l','pcs') NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` MODIFY COLUMN `tipe_order` enum('dine_in','pre_order') NOT NULL;--> statement-breakpoint
ALTER TABLE `payments` MODIFY COLUMN `status_bayar` enum('pending','paid','failed','refunded') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `payments` MODIFY COLUMN `metode` enum('cash','qris','card','transfer','e_wallet') NOT NULL;--> statement-breakpoint
ALTER TABLE `reservations` MODIFY COLUMN `status` enum('pending','confirmed','seated','completed','cancelled','no_show') DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `stock_movements` MODIFY COLUMN `tipe_mutasi` enum('in','out','adjustment') NOT NULL;--> statement-breakpoint
ALTER TABLE `tables` MODIFY COLUMN `zona` enum('indoor','outdoor','vip') NOT NULL;--> statement-breakpoint
ALTER TABLE `tables` MODIFY COLUMN `status` enum('available','occupied','reserved','maintenance') DEFAULT 'available' NOT NULL;