CREATE TABLE `account` (
	`id` varchar(255) PRIMARY KEY,
	`user_id` varchar(255) NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`access_token_expires_at` timestamp,
	`refresh_token_expires_at` timestamp,
	`scope` text,
	`id_token` text,
	`password` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `roles` (
	`id_role` int AUTO_INCREMENT PRIMARY KEY,
	`nama_role` varchar(100) NOT NULL,
	CONSTRAINT `nama_role_unique` UNIQUE INDEX(`nama_role`)
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(255) PRIMARY KEY,
	`user_id` varchar(255) NOT NULL,
	`token` varchar(255) NOT NULL,
	`expires_at` timestamp NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `token_unique` UNIQUE INDEX(`token`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` varchar(255) PRIMARY KEY,
	`name` text NOT NULL,
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`image` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`id_role` int,
	CONSTRAINT `email_unique` UNIQUE INDEX(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` varchar(255) PRIMARY KEY,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` timestamp NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id_log` int AUTO_INCREMENT PRIMARY KEY,
	`sumber_app` varchar(100) NOT NULL,
	`aksi` text NOT NULL,
	`waktu` timestamp NOT NULL DEFAULT (now()),
	`user_id` varchar(255)
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id_kategori` int AUTO_INCREMENT PRIMARY KEY,
	`nama_kategori` varchar(100) NOT NULL,
	CONSTRAINT `nama_kategori_unique` UNIQUE INDEX(`nama_kategori`)
);
--> statement-breakpoint
CREATE TABLE `ingredients` (
	`id_bahan` int AUTO_INCREMENT PRIMARY KEY,
	`nama_bahan` varchar(255) NOT NULL,
	`satuan` varchar(50) NOT NULL,
	`stok_saat_ini` decimal(10,2) NOT NULL DEFAULT (0.00),
	CONSTRAINT `nama_bahan_unique` UNIQUE INDEX(`nama_bahan`)
);
--> statement-breakpoint
CREATE TABLE `menus` (
	`id_menu` int AUTO_INCREMENT PRIMARY KEY,
	`nama_menu` varchar(255) NOT NULL,
	`harga` decimal(12,2) NOT NULL,
	`tersedia` boolean NOT NULL DEFAULT true,
	`id_kategori` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`id_order` int NOT NULL,
	`id_menu` int NOT NULL,
	`qty` int NOT NULL,
	`subtotal` decimal(12,2) NOT NULL,
	CONSTRAINT PRIMARY KEY(`id_order`,`id_menu`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id_order` int AUTO_INCREMENT PRIMARY KEY,
	`no_order` varchar(100) NOT NULL,
	`tipe_order` varchar(50) NOT NULL,
	`total_harga` decimal(12,2) NOT NULL,
	`id_reservasi` int,
	`id_meja` int,
	CONSTRAINT `no_order_unique` UNIQUE INDEX(`no_order`),
	CONSTRAINT `id_reservasi_unique` UNIQUE INDEX(`id_reservasi`)
);
--> statement-breakpoint
CREATE TABLE `payments` (
	`id_bayar` int AUTO_INCREMENT PRIMARY KEY,
	`status_bayar` varchar(50) NOT NULL DEFAULT 'pending',
	`metode` varchar(50) NOT NULL,
	`jml_bayar` decimal(12,2) NOT NULL,
	`user_id` varchar(255) NOT NULL,
	`id_order` int NOT NULL
);
--> statement-breakpoint
CREATE TABLE `recipes` (
	`id_menu` int NOT NULL,
	`id_bahan` int NOT NULL,
	`takaran` decimal(10,2) NOT NULL,
	CONSTRAINT PRIMARY KEY(`id_menu`,`id_bahan`)
);
--> statement-breakpoint
CREATE TABLE `reservations` (
	`id_reservasi` int AUTO_INCREMENT PRIMARY KEY,
	`kode_booking` varchar(100) NOT NULL,
	`tgl_jam` timestamp NOT NULL,
	`jml_tamu` int NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`user_id` varchar(255) NOT NULL,
	`id_meja` int NOT NULL,
	CONSTRAINT `kode_booking_unique` UNIQUE INDEX(`kode_booking`)
);
--> statement-breakpoint
CREATE TABLE `stock_movements` (
	`id_mutasi` int AUTO_INCREMENT PRIMARY KEY,
	`tanggal` timestamp NOT NULL DEFAULT (now()),
	`tipe_mutasi` varchar(50) NOT NULL,
	`jumlah` decimal(10,2) NOT NULL,
	`id_bahan` int NOT NULL,
	`id_order` int
);
--> statement-breakpoint
CREATE TABLE `tables` (
	`id_meja` int AUTO_INCREMENT PRIMARY KEY,
	`no_meja` varchar(50) NOT NULL,
	`kapasitas` int NOT NULL,
	`zona` varchar(100) NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'available',
	CONSTRAINT `no_meja_unique` UNIQUE INDEX(`no_meja`)
);
--> statement-breakpoint
ALTER TABLE `account` ADD CONSTRAINT `account_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `session` ADD CONSTRAINT `session_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `user` ADD CONSTRAINT `user_id_role_roles_id_role_fkey` FOREIGN KEY (`id_role`) REFERENCES `roles`(`id_role`) ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE `menus` ADD CONSTRAINT `menus_id_kategori_categories_id_kategori_fkey` FOREIGN KEY (`id_kategori`) REFERENCES `categories`(`id_kategori`) ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_id_order_orders_id_order_fkey` FOREIGN KEY (`id_order`) REFERENCES `orders`(`id_order`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_id_menu_menus_id_menu_fkey` FOREIGN KEY (`id_menu`) REFERENCES `menus`(`id_menu`) ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_id_reservasi_reservations_id_reservasi_fkey` FOREIGN KEY (`id_reservasi`) REFERENCES `reservations`(`id_reservasi`) ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_id_meja_tables_id_meja_fkey` FOREIGN KEY (`id_meja`) REFERENCES `tables`(`id_meja`) ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE `payments` ADD CONSTRAINT `payments_id_order_orders_id_order_fkey` FOREIGN KEY (`id_order`) REFERENCES `orders`(`id_order`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `recipes` ADD CONSTRAINT `recipes_id_menu_menus_id_menu_fkey` FOREIGN KEY (`id_menu`) REFERENCES `menus`(`id_menu`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `recipes` ADD CONSTRAINT `recipes_id_bahan_ingredients_id_bahan_fkey` FOREIGN KEY (`id_bahan`) REFERENCES `ingredients`(`id_bahan`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_user_id_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `reservations` ADD CONSTRAINT `reservations_id_meja_tables_id_meja_fkey` FOREIGN KEY (`id_meja`) REFERENCES `tables`(`id_meja`) ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_id_bahan_ingredients_id_bahan_fkey` FOREIGN KEY (`id_bahan`) REFERENCES `ingredients`(`id_bahan`) ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE `stock_movements` ADD CONSTRAINT `stock_movements_id_order_orders_id_order_fkey` FOREIGN KEY (`id_order`) REFERENCES `orders`(`id_order`) ON DELETE SET NULL;