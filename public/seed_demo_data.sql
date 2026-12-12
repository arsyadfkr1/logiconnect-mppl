-- ============================================================
-- LogiConnect - Seed Data Demo MPPL 2026
-- Mengisi database dengan data operasional nyata koridor Sumatera-Jawa
-- ============================================================

USE `mppl_logiconnect`;

SET FOREIGN_KEY_CHECKS = 0;

-- 1. USERS
INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password`, `role`, `is_online`) VALUES
(1, 'Ahmad Zaky (Prima Sports)', 'buyer@logiconnect.id', '081299887711', '$2y$10$demoHashedPasswordEnterprise2026', 'buyer', 0),
(2, 'Bambang Supriyanto', 'driver@logiconnect.id', '081377889922', '$2y$10$demoHashedPasswordEnterprise2026', 'driver', 1),
(3, 'Siti Rahma (Chief Dispatcher)', 'admin@logiconnect.id', '081122334455', '$2y$10$demoHashedPasswordEnterprise2026', 'admin', 1);

-- 2. CLIENTS (B2B UMKM)
INSERT INTO `clients` (`id`, `company_name`, `pic_name`, `phone`, `email`, `address`) VALUES
(1, 'Toko Prima Sports & Fitness Nusantara', 'Ahmad Zaky', '081299887711', 'order@primasports.id', 'Sentra Distribusi Alat Olahraga, Jl. Raden Intan No. 45, Bandar Lampung');

-- 3. PROFILES
INSERT INTO `buyer_profiles` (`user_id`, `client_id`, `home_address`, `office_address`) VALUES
(1, 1, 'Perumahan Bukit Kencana Blok C-12, Bandar Lampung', 'Sentra Gudang Alat Olahraga, Way Lunik, Bandar Lampung');

INSERT INTO `driver_profiles` (`user_id`, `home_address`, `license_no`) VALUES
(2, 'Jl. Yos Sudarso No. 88, Panjang, Bandar Lampung', 'SIM-B2-UMUM-2610-99482');

INSERT INTO `admin_profiles` (`user_id`, `home_address`) VALUES
(3, 'Control Tower LogiConnect, Daan Mogot KM 12, Jakarta Barat');

-- 4. VEHICLES (ARMADA)
INSERT INTO `vehicles` (`id`, `license_plate`, `vehicle_type`, `max_capacity_kg`, `status`) VALUES
(1, 'BE 8812 AM', 'Isuzu Giga FVM 240PS (Wingbox 10 Roda)', 14000.00, 'in_use'),
(2, 'B 9421 KXS', 'Mitsubishi Fuso Fighter (Box Pendingin)', 8500.00, 'available'),
(3, 'BG 7719 FA', 'Hino Ranger FL (Heavy Cargo 500)', 16000.00, 'available');

-- 5. INSPEKSI KENDARAAN (CHECKLIST PRA-JALAN)
INSERT INTO `vehicle_inspections` (`id`, `vehicle_id`, `driver_id`, `tire_ok`, `fuel_ok`, `brake_ok`, `notes`, `is_roadworthy`, `inspected_at`) VALUES
(1, 1, 2, 1, 1, 1, 'Tekanan ban 110 PSI, solar Dexlite 100%, rem angin berfungsi normal, surat uji KIR & ASDP aktif', 1, NOW());

-- 6. MASTER TARIF
INSERT INTO `tariffs` (`id`, `service_type`, `vehicle_type`, `price_per_km`, `extra_cost_per_kg`, `is_active`) VALUES
(1, 'LTL Freight Sharing', 'Truk Wingbox', 4500.00, 750.00, 1),
(2, 'Dedicated Truck', 'Truk Fuso Box', 6800.00, 500.00, 1),
(3, 'Inter-island Container', 'Kontainer 20ft ASDP', 8500.00, 1200.00, 1);

-- 7. ORDERS (4 PESANAN AKTIF TOKO ALAT OLAHRAGA PRIMA SPORTS)
INSERT INTO `orders` (`id`, `tracking_number`, `buyer_id`, `tariff_id`, `origin_address`, `origin_lat`, `origin_lng`, `destination_address`, `destination_lat`, `destination_lng`, `weight_kg`, `distance_km`, `service_type`, `price_per_km_used`, `extra_cost_per_kg_used`, `total_cost`, `status`, `created_at`) VALUES
(1, 'RESI-2026-001', 1, 1, 'Gudang Alat Olahraga Lamsel, Kalianda, Lampung Selatan', -5.7314, 105.5891, 'Toko Prima Sports Cabang Mall Senayan, Jakarta Pusat', -6.2255, 106.7997, 1250.00, 235.00, 'LTL Freight Sharing', 4500.00, 750.00, 3450000.00, 'in_transit', NOW() - INTERVAL 12 HOUR),
(2, 'RESI-2026-002', 1, 1, 'Sentra Pabrik Barbell & Fitness, Sukabumi, Bandar Lampung', -5.3971, 105.2668, 'Pusat Grosir Pasar Pagi Mangga Dua, Jakarta Utara', -6.1362, 106.8241, 980.00, 248.00, 'LTL Freight Sharing', 4500.00, 750.00, 2850000.00, 'in_transit', NOW() - INTERVAL 10 HOUR),
(3, 'RESI-2026-003', 1, 1, 'Hub Distribusi Apparel & Matras Yoga, Natar, Lampung Selatan', -5.3211, 105.2014, 'Mega Store Olahraga Galaxy Mall, Bekasi Selatan', -6.2415, 106.9924, 420.00, 260.00, 'LTL Freight Sharing', 4500.00, 750.00, 1780000.00, 'in_transit', NOW() - INTERVAL 8 HOUR),
(4, 'RESI-2026-004', 1, 1, 'Workshop Fabrikasi Power Rack & Bench, Panjang, Bandar Lampung', -5.4678, 105.3195, 'Commercial Gym Hub Sudirman Central Business District (SCBD), Jakarta', -6.2281, 106.8074, 1450.00, 240.00, 'LTL Freight Sharing', 4500.00, 750.00, 3920000.00, 'in_transit', NOW() - INTERVAL 6 HOUR);

-- 8. ORDER ITEMS (RINCIAN BARANG OLAHRAGA)
INSERT INTO `order_items` (`order_id`, `item_name`, `quantity`, `delivered_quantity`) VALUES
(1, 'Dumbbell Cast Iron Set (10kg, 15kg, 20kg)', 45, 0),
(1, 'Olympic Barbell Chrome 20kg Standard', 20, 0),
(2, 'Commercial Motorized Treadmill 4.0 HP', 4, 0),
(2, 'Spinning Magnetic Exercise Bike', 8, 0),
(3, 'Matras Yoga NBR High Density 10mm', 120, 0),
(3, 'Apparel Dry-Fit Kompresi Premium', 250, 0),
(4, 'Heavy Duty Power Cage / Squat Rack', 3, 0),
(4, 'Adjustable Incline/Decline Bench Press', 6, 0);

-- 9. PEMBAYARAN (STATUS: LUNAS / PAID)
INSERT INTO `payments` (`order_id`, `amount`, `payment_method`, `status`, `paid_at`) VALUES
(1, 3450000.00, 'BCA Virtual Account B2B', 'paid', NOW() - INTERVAL 11 HOUR),
(2, 2850000.00, 'Mandiri Supply Chain Financing', 'paid', NOW() - INTERVAL 9 HOUR),
(3, 1780000.00, 'QRIS Bisnis UMKM', 'paid', NOW() - INTERVAL 7 HOUR),
(4, 3920000.00, 'BNI Corporate Transfer', 'paid', NOW() - INTERVAL 5 HOUR);

-- 10. SURAT JALAN RESMI (MANIFEST KONVOI KORIDOR SUMATERA-JAWA)
INSERT INTO `surat_jalan` (`id`, `manifest_number`, `admin_id`, `driver_id`, `vehicle_id`, `status`, `approved_at`, `created_at`) VALUES
(1, 'MNF-ASDP-2026-042', 3, 2, 1, 'in_transit', NOW() - INTERVAL 5 HOUR, NOW() - INTERVAL 6 HOUR);

-- 11. PENGELOMPOKKAN ORDER KE SURAT JALAN (DROP SEQUENCE TERDEKAT -> TERJAUH)
INSERT INTO `surat_jalan_orders` (`surat_jalan_id`, `order_id`, `drop_sequence`) VALUES
(1, 1, 1), -- Titik Antar 1: Senayan, Jakarta Pusat
(1, 4, 2), -- Titik Antar 2: SCBD, Jakarta Selatan
(1, 2, 3), -- Titik Antar 3: Mangga Dua, Jakarta Utara
(1, 3, 4); -- Titik Antar 4: Galaxy Mall, Bekasi Selatan

-- 12. TELEMETRI LOKASI DRIVER (KAPAL FERI ASDP BAKAUHENI - MERAK)
INSERT INTO `driver_locations` (`driver_id`, `latitude`, `longitude`, `recorded_at`) VALUES
(2, -5.8724000, 105.7532000, NOW());

-- 13. NOTIFIKASI
INSERT INTO `notifications` (`user_id`, `order_id`, `message`, `is_read`, `created_at`) VALUES
(1, 1, 'Muatan kargo Anda (RESI-2026-001) telah naik kapal KMP Portlink di Pelabuhan Bakauheni menuju Pelabuhan Merak.', 1, NOW() - INTERVAL 2 HOUR),
(2, 1, 'Surat Jalan No. MNF-ASDP-2026-042 telah di-ACC Dispatcher. Harap lakukan penyeberangan Selat Sunda sesuai jadwal ASDP.', 1, NOW() - INTERVAL 5 HOUR),
(3, 1, 'Armada Isuzu Giga (BE 8812 AM) terdeteksi aman di koridor penyeberangan Bakauheni-Merak dengan berat total 4.100 kg.', 0, NOW() - INTERVAL 1 HOUR);

SET FOREIGN_KEY_CHECKS = 1;
