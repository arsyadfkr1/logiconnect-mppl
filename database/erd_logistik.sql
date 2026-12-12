-- ============================================================
-- ERD Sistem Pengiriman Barang (Buyer, Driver, Admin)
-- Dialek: MySQL 8 / MariaDB (InnoDB, utf8mb4)
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 1. USERS & PROFIL
-- ------------------------------------------------------------

CREATE TABLE `users` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(255) NOT NULL,
  `email`      VARCHAR(255) NOT NULL,
  `phone`      VARCHAR(30)  NOT NULL,
  `password`   VARCHAR(255) NOT NULL,
  `role`       ENUM('buyer','driver','admin') NOT NULL,
  `is_online`  TINYINT(1) NOT NULL DEFAULT 0,          -- aktivasi status online driver
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  UNIQUE KEY `uq_users_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Master client B2B (pelanggan perusahaan)
CREATE TABLE `clients` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `company_name`  VARCHAR(255) NOT NULL,
  `pic_name`      VARCHAR(255),
  `phone`         VARCHAR(30),
  `email`         VARCHAR(255),
  `address`       TEXT,
  `created_at`    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `buyer_profiles` (
  `user_id`        INT UNSIGNED NOT NULL,
  `client_id`      INT UNSIGNED NULL,                  -- NULL = pelanggan perorangan, terisi = B2B
  `home_address`   TEXT,
  `office_address` TEXT,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_buyer_user`   FOREIGN KEY (`user_id`)   REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_buyer_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `driver_profiles` (
  `user_id`      INT UNSIGNED NOT NULL,
  `home_address` TEXT,
  `license_no`   VARCHAR(50),                          -- nomor SIM
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_driver_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `admin_profiles` (
  `user_id`      INT UNSIGNED NOT NULL,
  `home_address` TEXT,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_admin_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 2. ARMADA & TARIF
-- ------------------------------------------------------------

-- Penugasan driver ke kendaraan dicatat di surat_jalan (bukan di sini),
-- supaya tidak ada dua sumber data yang bisa saling bertentangan.
CREATE TABLE `vehicles` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `license_plate`   VARCHAR(20)  NOT NULL,
  `vehicle_type`    VARCHAR(100) NOT NULL,
  `max_capacity_kg` DECIMAL(10,2) NOT NULL,
  `status`          ENUM('available','in_use','maintenance') NOT NULL DEFAULT 'available',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_vehicles_plate` (`license_plate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Checklist inspeksi per hari (riwayat, bukan satu nilai tunggal)
CREATE TABLE `vehicle_inspections` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `vehicle_id`    INT UNSIGNED NOT NULL,
  `driver_id`     INT UNSIGNED NOT NULL,
  `tire_ok`       TINYINT(1) NOT NULL,
  `fuel_ok`       TINYINT(1) NOT NULL,
  `brake_ok`      TINYINT(1) NOT NULL,
  `notes`         TEXT,
  `is_roadworthy` TINYINT(1) NOT NULL,
  `inspected_at`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_insp_vehicle` (`vehicle_id`, `inspected_at`),
  CONSTRAINT `fk_insp_vehicle` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`),
  CONSTRAINT `fk_insp_driver`  FOREIGN KEY (`driver_id`)  REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Asumsi: tarif dipilih berdasarkan jenis layanan yang dipilih buyer.
-- Sesuaikan jika tarif ternyata ditentukan oleh jenis kendaraan saja.
CREATE TABLE `tariffs` (
  `id`                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `service_type`      VARCHAR(100) NOT NULL,
  `vehicle_type`      VARCHAR(100),
  `price_per_km`      DECIMAL(12,2) NOT NULL,
  `extra_cost_per_kg` DECIMAL(12,2) NOT NULL DEFAULT 0,
  `is_active`         TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_tariff_service` (`service_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 3. PESANAN
-- ------------------------------------------------------------

CREATE TABLE `orders` (
  `id`                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tracking_number`     VARCHAR(50)  NOT NULL,         -- no resi, di-generate otomatis & berurutan
  `buyer_id`            INT UNSIGNED NOT NULL,
  `tariff_id`           INT UNSIGNED NULL,
  `origin_address`      TEXT NOT NULL,
  `origin_lat`          DECIMAL(10,7),
  `origin_lng`          DECIMAL(10,7),
  `destination_address` TEXT NOT NULL,
  `destination_lat`     DECIMAL(10,7),
  `destination_lng`     DECIMAL(10,7),
  `weight_kg`           DECIMAL(10,2) NOT NULL,
  `distance_km`         DECIMAL(10,2),
  `service_type`        VARCHAR(100) NOT NULL,
  -- snapshot tarif saat order dibuat, supaya biaya lama tidak berubah saat master tarif diubah
  `price_per_km_used`   DECIMAL(12,2),
  `extra_cost_per_kg_used` DECIMAL(12,2),
  `total_cost`          DECIMAL(14,2) NOT NULL DEFAULT 0,
  `status`              ENUM(
                          'pending_payment','pending','dispatched','in_transit',
                          'delivered','failed',
                          'cancel_requested','canceled',
                          'return_requested','returned'
                        ) NOT NULL DEFAULT 'pending_payment',
  `cancel_reason`       TEXT,
  `created_at`          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_tracking` (`tracking_number`),
  KEY `idx_orders_buyer` (`buyer_id`, `created_at`),
  KEY `idx_orders_status` (`status`),
  CONSTRAINT `fk_orders_buyer`  FOREIGN KEY (`buyer_id`)  REFERENCES `users` (`id`),
  CONSTRAINT `fk_orders_tariff` FOREIGN KEY (`tariff_id`) REFERENCES `tariffs` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `order_items` (
  `id`                 INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id`           INT UNSIGNED NOT NULL,
  `item_name`          VARCHAR(255) NOT NULL,
  `quantity`           INT UNSIGNED NOT NULL,
  `delivered_quantity` INT UNSIGNED NOT NULL DEFAULT 0, -- untuk pengiriman parsial
  PRIMARY KEY (`id`),
  KEY `idx_items_order` (`order_id`),
  CONSTRAINT `fk_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Riwayat perubahan status (untuk pelacakan buyer & audit admin)
CREATE TABLE `order_status_history` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id`   INT UNSIGNED NOT NULL,
  `status`     VARCHAR(50) NOT NULL,
  `note`       TEXT,                                   -- mis. alasan gagal diantar
  `changed_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_hist_order` (`order_id`, `created_at`),
  CONSTRAINT `fk_hist_order` FOREIGN KEY (`order_id`)   REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_hist_user`  FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `payments` (
  `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id`       INT UNSIGNED NOT NULL,
  `amount`         DECIMAL(14,2) NOT NULL,
  `payment_method` VARCHAR(50),
  `status`         ENUM('pending','paid','failed','expired','refunded') NOT NULL DEFAULT 'pending',
  `expires_at`     TIMESTAMP NULL,                     -- dipakai job auto-cancel
  `paid_at`        TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  KEY `idx_pay_order` (`order_id`),
  KEY `idx_pay_expiry` (`status`, `expires_at`),
  CONSTRAINT `fk_pay_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Pengajuan retur (admin: Accept / Decline)
CREATE TABLE `returns` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id`    INT UNSIGNED NOT NULL,
  `reason`      TEXT NOT NULL,
  `status`      ENUM('requested','accepted','declined','completed') NOT NULL DEFAULT 'requested',
  `reviewed_by` INT UNSIGNED NULL,
  `created_at`  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ret_order` (`order_id`),
  CONSTRAINT `fk_ret_order` FOREIGN KEY (`order_id`)    REFERENCES `orders` (`id`),
  CONSTRAINT `fk_ret_admin` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 4. SURAT JALAN & PENGIRIMAN
-- ------------------------------------------------------------

CREATE TABLE `surat_jalan` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `manifest_number` VARCHAR(50) NOT NULL,
  `admin_id`        INT UNSIGNED NOT NULL,
  `driver_id`       INT UNSIGNED NOT NULL,
  `vehicle_id`      INT UNSIGNED NOT NULL,
  `status`          ENUM('draft','approved','dispatched','in_transit','completed','canceled')
                    NOT NULL DEFAULT 'draft',
  `approved_at`     TIMESTAMP NULL,                    -- "ACC surat jalan"
  `created_at`      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sj_manifest` (`manifest_number`),
  KEY `idx_sj_driver` (`driver_id`, `status`),
  CONSTRAINT `fk_sj_admin`   FOREIGN KEY (`admin_id`)   REFERENCES `users` (`id`),
  CONSTRAINT `fk_sj_driver`  FOREIGN KEY (`driver_id`)  REFERENCES `users` (`id`),
  CONSTRAINT `fk_sj_vehicle` FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `surat_jalan_orders` (
  `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `surat_jalan_id` INT UNSIGNED NOT NULL,
  `order_id`       INT UNSIGNED NOT NULL,
  `drop_sequence`  INT UNSIGNED,                       -- urutan titik antar (terdekat → terjauh)
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sjo_order` (`order_id`),              -- satu order hanya masuk satu surat jalan aktif
  KEY `idx_sjo_sj` (`surat_jalan_id`, `drop_sequence`),
  CONSTRAINT `fk_sjo_sj`    FOREIGN KEY (`surat_jalan_id`) REFERENCES `surat_jalan` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_sjo_order` FOREIGN KEY (`order_id`)       REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `proof_of_deliveries` (
  `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id`       INT UNSIGNED NOT NULL,
  `driver_id`      INT UNSIGNED NOT NULL,
  `photo_url`      VARCHAR(500),                       -- Firebase / Google Cloud Storage
  `status`         ENUM('accepted','declined') NOT NULL,
  `failure_reason` TEXT,                               -- jika gagal diantar / declined
  `delivered_at`   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pod_order` (`order_id`),
  CONSTRAINT `fk_pod_order`  FOREIGN KEY (`order_id`)  REFERENCES `orders` (`id`),
  CONSTRAINT `fk_pod_driver` FOREIGN KEY (`driver_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Lokasi terakhir driver untuk live map admin
CREATE TABLE `driver_locations` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `driver_id`   INT UNSIGNED NOT NULL,
  `latitude`    DECIMAL(10,7) NOT NULL,
  `longitude`   DECIMAL(10,7) NOT NULL,
  `recorded_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_loc_driver` (`driver_id`, `recorded_at`),
  CONSTRAINT `fk_loc_driver` FOREIGN KEY (`driver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 5. KOMPLAIN & NOTIFIKASI
-- ------------------------------------------------------------

CREATE TABLE `complaints` (
  `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ticket_number`  VARCHAR(50) NOT NULL,
  `order_id`       INT UNSIGNED NOT NULL,
  `complaint_type` VARCHAR(100) NOT NULL,
  `description`    TEXT NOT NULL,
  `admin_reply`    TEXT,
  `replied_by`     INT UNSIGNED NULL,
  `status`         ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
  `created_at`     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_complaint_ticket` (`ticket_number`),
  KEY `idx_comp_order` (`order_id`),
  CONSTRAINT `fk_comp_order` FOREIGN KEY (`order_id`)   REFERENCES `orders` (`id`),
  CONSTRAINT `fk_comp_admin` FOREIGN KEY (`replied_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `notifications` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    INT UNSIGNED NOT NULL,
  `order_id`   INT UNSIGNED NULL,
  `message`    TEXT NOT NULL,
  `is_read`    TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user` (`user_id`, `is_read`, `created_at`),
  CONSTRAINT `fk_notif_user`  FOREIGN KEY (`user_id`)  REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notif_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
