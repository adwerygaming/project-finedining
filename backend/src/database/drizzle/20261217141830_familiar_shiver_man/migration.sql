ALTER TABLE `menus` DROP CONSTRAINT `menus_id_kategori_categories_id_kategori_fkey`;--> statement-breakpoint
DROP INDEX `nama_kategori_unique` ON `categories`;--> statement-breakpoint
ALTER TABLE `menus` MODIFY COLUMN `nama_menu` varchar(150) NOT NULL;--> statement-breakpoint
ALTER TABLE `menus` MODIFY COLUMN `harga` decimal(12,2) DEFAULT (0.00);--> statement-breakpoint
ALTER TABLE `categories` ADD `deskripsi` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `harga_paket` decimal(12,2) DEFAULT (0.00) NOT NULL;--> statement-breakpoint
ALTER TABLE `menus` ADD `course` enum('pembuka','utama','minuman','penutup') NOT NULL;--> statement-breakpoint
ALTER TABLE `menus` ADD CONSTRAINT `menus_id_kategori_categories_id_kategori_fkey` FOREIGN KEY (`id_kategori`) REFERENCES `categories`(`id_kategori`) ON DELETE CASCADE;