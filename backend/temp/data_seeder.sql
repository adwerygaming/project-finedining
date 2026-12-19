-- ==========================================
-- 1. TABLES (Indoor, Outdoor, VIP)
-- ==========================================
INSERT INTO `tables` (`id_meja`, `no_meja`, `kapasitas`, `zona`, `status`) VALUES
(1, 'IND-01', 2, 'indoor', 'available'),
(2, 'IND-02', 4, 'indoor', 'available'),
(3, 'IND-03', 4, 'indoor', 'available'),
(4, 'OUT-01', 4, 'outdoor', 'available'),
(5, 'OUT-02', 6, 'outdoor', 'maintenance'),
(6, 'VIP-01', 8, 'vip', 'available');

-- ==========================================
-- 2. CATEGORIES (Themes: Japanese, Indonesian, American)
-- ==========================================
INSERT INTO `categories` (`id_kategori`, `nama_kategori`, `deskripsi`, `harga_paket`) VALUES
(1, 'Japanese Kaiseki', 'Keseimbangan rasa autentik Jepang dari hidangan pembuka lembut hingga penutup matcha.', 280000.00),
(2, 'Indonesian Nusantara', 'Cita rasa rempah tradisional khas Nusantara yang kaya dan hangat.', 140000.00),
(3, 'American Steakhouse', 'Hidangan klasik bergaya Amerika dengan panggangan daging pilihan dan saus gurih.', 320000.00);

-- ==========================================
-- 3. MENUS (4 Courses per Theme)
-- ==========================================
INSERT INTO `menus` (`id_menu`, `nama_menu`, `course`, `harga`, `tersedia`, `id_kategori`) VALUES
-- Japanese Kaiseki
(1, 'Edamame & Crispy Gyoza', 'pembuka', 0.00, true, 1),
(2, 'Salmon Teriyaki Donburi', 'utama', 0.00, true, 1),
(3, 'Iced Roasted Green Tea (Hojicha)', 'minuman', 0.00, true, 1),
(4, 'Matcha Mochi Ice Cream', 'penutup', 0.00, true, 1),

-- Indonesian Nusantara
(5, 'Tahu Tempe Bacem & Sambal Terasi', 'pembuka', 0.00, true, 2),
(6, 'Nasi Rendang Sapi', 'utama', 0.00, true, 2),
(7, 'Es Teh Lemon', 'minuman', 0.00, true, 2),
(8, 'Klepon Hangat Gula Aren', 'penutup', 0.00, true, 2),

-- American Steakhouse
(9, 'Classic Caesar Salad', 'pembuka', 0.00, true, 3),
(10, 'Grilled Ribeye Steak & Mashed Potato', 'utama', 0.00, true, 3),
(11, 'Sparkling Berry Lemonade', 'minuman', 0.00, true, 3),
(12, 'New York Cheesecake', 'penutup', 0.00, true, 3);

-- ==========================================
-- 4. INGREDIENTS
-- ==========================================
INSERT INTO `ingredients` (`id_bahan`, `nama_bahan`, `satuan`, `stok_saat_ini`) VALUES
-- Japanese
(1, 'Norwegian Salmon Fillet', 'g', 3500.00),
(2, 'Teriyaki Glaze Sauce', 'ml', 1000.00),
(3, 'Matcha Powder Ceremonial', 'g', 500.00),

-- Indonesian
(4, 'Beef Chuck (Rendang)', 'g', 5000.00),
(5, 'Coconut Milk (Santan)', 'ml', 3000.00),
(6, 'Palm Sugar (Gula Aren)', 'g', 1500.00),

-- American
(7, 'US Prime Ribeye Steak', 'g', 4500.00),
(8, 'Romaine Lettuce', 'g', 2000.00),
(9, 'Cream Cheese Block', 'g', 2000.00);

-- ==========================================
-- 5. STOCK MOVEMENTS (Initial Restock)
-- ==========================================
INSERT INTO `stock_movements` (`id_mutasi`, `tipe_mutasi`, `jumlah`, `id_bahan`, `id_order`) VALUES
(1, 'in', 3500.00, 1, NULL),
(2, 'in', 1000.00, 2, NULL),
(3, 'in', 500.00, 3, NULL),
(4, 'in', 5000.00, 4, NULL),
(5, 'in', 3000.00, 5, NULL),
(6, 'in', 1500.00, 6, NULL),
(7, 'in', 4500.00, 7, NULL),
(8, 'in', 2000.00, 8, NULL),
(9, 'in', 2000.00, 9, NULL);