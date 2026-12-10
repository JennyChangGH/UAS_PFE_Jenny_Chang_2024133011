-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 10, 2026 at 04:23 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `uas_pfe_2024133011_jenny_chang`
--

-- --------------------------------------------------------

--
-- Table structure for table `table_category`
--

CREATE TABLE `table_category` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_category`
--

INSERT INTO `table_category` (`id`, `name`) VALUES
(3, 'Alat Tulis'),
(4, 'Elektronik'),
(1, 'Makanan'),
(2, 'Minuman');

-- --------------------------------------------------------

--
-- Table structure for table `table_city`
--

CREATE TABLE `table_city` (
  `id` int(11) NOT NULL,
  `province_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_city`
--

INSERT INTO `table_city` (`id`, `province_id`, `name`) VALUES
(1, 1, 'Batam'),
(2, 1, 'Tanjungpinang'),
(3, 2, 'Jakarta Pusat'),
(4, 2, 'Jakarta Selatan'),
(5, 3, 'Bandung'),
(6, 3, 'Bekasi'),
(8, 4, 'Binjai'),
(7, 4, 'Medan');

-- --------------------------------------------------------

--
-- Table structure for table `table_customer`
--

CREATE TABLE `table_customer` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` varchar(250) DEFAULT NULL,
  `city_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_customer`
--

INSERT INTO `table_customer` (`id`, `name`, `phone`, `address`, `city_id`) VALUES
(1, 'Pelanggan Umum', '089874426877', 'Batam', 1),
(2, 'Toko Maju Jaya', '081234567801', 'Jl. Nagoya No. 10', 1),
(3, 'Warung Bu Sari', '081234567802', 'Jl. Merdeka No. 5', 2),
(4, 'CV Sentosa Abadi', '081234567803', 'Jl. Sudirman No. 21', 4),
(5, 'Budi Santoso', '081234567804', 'Jl. Braga No. 7', 5);

-- --------------------------------------------------------

--
-- Table structure for table `table_menu`
--

CREATE TABLE `table_menu` (
  `id` int(11) NOT NULL,
  `menu_name` varchar(100) NOT NULL,
  `url_menu` varchar(100) NOT NULL,
  `parent_id` int(11) NOT NULL DEFAULT 0,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_menu`
--

INSERT INTO `table_menu` (`id`, `menu_name`, `url_menu`, `parent_id`, `sort_order`, `is_active`) VALUES
(1, 'Transaksi', '#', 0, 1, 1),
(2, 'Transaksi Baru', '/pos', 1, 1, 1),
(3, 'Daftar Penjualan', '/sales', 1, 2, 1),
(4, 'Laporan Penjualan', '/reports', 1, 3, 1),
(5, 'Master Data', '#', 0, 2, 1),
(6, 'Produk', '/products', 5, 1, 1),
(7, 'Kategori', '/categories', 5, 2, 1),
(8, 'Sub Kategori', '/sub-categories', 5, 3, 1),
(9, 'Pelanggan', '/customers', 5, 4, 1),
(10, 'Provinsi', '/provinces', 5, 5, 1),
(11, 'Kota', '/cities', 5, 6, 1),
(12, 'Metode Pembayaran', '/payment-methods', 5, 7, 1),
(13, 'Pengaturan', '#', 0, 3, 1),
(14, 'Manajemen User', '/users', 13, 1, 1),
(15, 'Manajemen Role', '/roles', 13, 2, 1);

-- --------------------------------------------------------

--
-- Table structure for table `table_payment_method`
--

CREATE TABLE `table_payment_method` (
  `id` int(11) NOT NULL,
  `type` varchar(30) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_payment_method`
--

INSERT INTO `table_payment_method` (`id`, `type`, `name`) VALUES
(7, 'E-Wallet', 'DANA'),
(5, 'E-Wallet', 'GoPay'),
(6, 'E-Wallet', 'OVO'),
(8, 'Kartu', 'Debit'),
(9, 'Kartu', 'Kredit'),
(2, 'Transfer Bank', 'BCA'),
(4, 'Transfer Bank', 'BNI'),
(3, 'Transfer Bank', 'Mandiri'),
(1, 'Tunai', 'Cash');

-- --------------------------------------------------------

--
-- Table structure for table `table_product`
--

CREATE TABLE `table_product` (
  `id` int(11) NOT NULL,
  `code` varchar(20) NOT NULL,
  `name` varchar(150) NOT NULL,
  `sub_category_id` int(11) NOT NULL,
  `unit` varchar(20) NOT NULL DEFAULT 'pcs',
  `price` decimal(18,2) NOT NULL DEFAULT 0.00,
  `stock` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_product`
--

INSERT INTO `table_product` (`id`, `code`, `name`, `sub_category_id`, `unit`, `price`, `stock`) VALUES
(1, 'PRD-001', 'Roti Tawar', 1, 'bungkus', 15000.00, 30),
(2, 'PRD-002', 'Roti Cokelat', 1, 'pcs', 8000.00, 35),
(3, 'PRD-003', 'Indomie Goreng', 2, 'pcs', 3500.00, 190),
(4, 'PRD-004', 'Mie Sedaap Soto', 2, 'pcs', 3200.00, 150),
(5, 'PRD-005', 'Keripik Kentang', 3, 'bungkus', 12000.00, 60),
(6, 'PRD-006', 'Teh Botol', 4, 'botol', 5000.00, 120),
(7, 'PRD-007', 'Teh Pucuk', 4, 'botol', 4500.00, 90),
(8, 'PRD-008', 'Kopi Susu Kaleng', 5, 'kaleng', 9000.00, 48),
(9, 'PRD-009', 'Air Mineral 600ml', 6, 'botol', 3000.00, 240),
(10, 'PRD-010', 'Pulpen Hitam', 7, 'pcs', 3500.00, 200),
(11, 'PRD-011', 'Buku Tulis 58 Lbr', 8, 'pcs', 6000.00, 100),
(12, 'PRD-012', 'Kabel Data USB-C', 9, 'pcs', 25000.00, 30),
(13, 'PRD-013', 'Earphone', 9, 'pcs', 45000.00, 8),
(14, 'PRD-014', 'Baterai AA (isi 2)', 10, 'pak', 14000.00, 5);

-- --------------------------------------------------------

--
-- Table structure for table `table_province`
--

CREATE TABLE `table_province` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_province`
--

INSERT INTO `table_province` (`id`, `name`) VALUES
(2, 'DKI Jakarta'),
(3, 'Jawa Barat'),
(1, 'Kepulauan Riau'),
(4, 'Sumatera Utara');

-- --------------------------------------------------------

--
-- Table structure for table `table_role`
--

CREATE TABLE `table_role` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(250) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_role`
--

INSERT INTO `table_role` (`id`, `name`, `description`) VALUES
(1, 'Administrator', 'Akses penuh ke semua menu'),
(2, 'Kasir', 'Membuat dan mengubah penjualan, mengelola pelanggan'),
(3, 'Pengamat', 'Hanya melihat data penjualan dan laporan'),
(4, 'Gudang', 'Mengelola produk, kategori, dan sub kategori');

-- --------------------------------------------------------

--
-- Table structure for table `table_role_privilege`
--

CREATE TABLE `table_role_privilege` (
  `id` int(11) NOT NULL,
  `id_role` int(11) NOT NULL,
  `id_menu` int(11) NOT NULL,
  `can_read` tinyint(1) NOT NULL DEFAULT 0,
  `can_create` tinyint(1) NOT NULL DEFAULT 0,
  `can_update` tinyint(1) NOT NULL DEFAULT 0,
  `can_delete` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_role_privilege`
--

INSERT INTO `table_role_privilege` (`id`, `id_role`, `id_menu`, `can_read`, `can_create`, `can_update`, `can_delete`) VALUES
(1, 1, 2, 1, 1, 1, 1),
(2, 1, 3, 1, 1, 1, 1),
(3, 1, 4, 1, 1, 1, 1),
(4, 1, 6, 1, 1, 1, 1),
(5, 1, 7, 1, 1, 1, 1),
(6, 1, 8, 1, 1, 1, 1),
(7, 1, 9, 1, 1, 1, 1),
(8, 1, 10, 1, 1, 1, 1),
(9, 1, 11, 1, 1, 1, 1),
(10, 1, 12, 1, 1, 1, 1),
(11, 1, 14, 1, 1, 1, 1),
(12, 2, 2, 1, 1, 0, 0),
(13, 2, 3, 1, 0, 1, 0),
(14, 2, 6, 1, 0, 0, 0),
(15, 2, 9, 1, 1, 1, 0),
(16, 3, 3, 1, 0, 0, 0),
(17, 3, 4, 1, 0, 0, 0),
(18, 3, 6, 1, 0, 0, 0),
(19, 3, 7, 1, 0, 0, 0),
(20, 3, 9, 1, 0, 0, 0),
(32, 4, 6, 1, 1, 1, 1),
(33, 4, 7, 1, 1, 1, 1),
(34, 4, 8, 1, 1, 1, 1),
(35, 4, 9, 1, 0, 0, 0),
(38, 1, 15, 1, 1, 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `table_sale`
--

CREATE TABLE `table_sale` (
  `id` int(11) NOT NULL,
  `invoice_no` varchar(40) NOT NULL,
  `sale_date` datetime NOT NULL,
  `customer_id` int(11) NOT NULL,
  `payment_method_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `subtotal` decimal(18,2) NOT NULL DEFAULT 0.00,
  `discount_percent` decimal(5,2) NOT NULL DEFAULT 0.00,
  `discount_amount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `ppn_rate` decimal(5,2) NOT NULL DEFAULT 2.50,
  `ppn_amount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `total` decimal(18,2) NOT NULL DEFAULT 0.00,
  `paid_amount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `change_amount` decimal(18,2) NOT NULL DEFAULT 0.00,
  `note` varchar(250) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_sale`
--

INSERT INTO `table_sale` (`id`, `invoice_no`, `sale_date`, `customer_id`, `payment_method_id`, `user_id`, `subtotal`, `discount_percent`, `discount_amount`, `ppn_rate`, `ppn_amount`, `total`, `paid_amount`, `change_amount`, `note`) VALUES
(1, 'INV-CONTOH-0001', '2026-12-01 23:28:28', 2, 2, 2, 260000.00, 0.00, 0.00, 2.50, 6500.00, 266500.00, 266500.00, 0.00, NULL),
(2, 'INV-CONTOH-0002', '2026-12-02 23:28:28', 1, 1, 2, 48000.00, 0.00, 0.00, 2.50, 1200.00, 49200.00, 49200.00, 0.00, NULL),
(3, 'INV-CONTOH-0003', '2026-12-03 23:28:28', 4, 3, 1, 215000.00, 5.00, 10750.00, 2.50, 5106.25, 209356.25, 209356.25, 0.00, NULL),
(4, 'INV-CONTOH-0004', '2026-12-04 23:28:28', 3, 5, 2, 228000.00, 0.00, 0.00, 2.50, 5700.00, 233700.00, 233700.00, 0.00, NULL),
(5, 'INV-CONTOH-0005', '2026-12-05 23:28:28', 5, 8, 2, 102000.00, 0.00, 0.00, 2.50, 2550.00, 104550.00, 104550.00, 0.00, NULL),
(6, 'INV-CONTOH-0006', '2026-12-06 23:28:00', 5, 4, 1, 496000.00, 10.00, 49600.00, 2.50, 11160.00, 457560.00, 457560.00, 0.00, ''),
(7, 'INV-CONTOH-0007', '2026-12-07 23:28:28', 1, 1, 2, 39000.00, 0.00, 0.00, 2.50, 975.00, 39975.00, 39975.00, 0.00, NULL),
(11, 'INV-20261210-0011', '2026-12-10 21:18:00', 5, 3, 1, 150000.00, 0.00, 0.00, 2.50, 3750.00, 153750.00, 153750.00, 0.00, ''),
(12, 'INV-20261210-0012', '2026-12-10 22:08:00', 3, 1, 1, 35000.00, 5.00, 1750.00, 2.50, 831.25, 34081.25, 50000.00, 15918.75, '');

-- --------------------------------------------------------

--
-- Table structure for table `table_sale_item`
--

CREATE TABLE `table_sale_item` (
  `id` int(11) NOT NULL,
  `sale_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `product_name` varchar(150) NOT NULL,
  `price` decimal(18,2) NOT NULL,
  `qty` int(11) NOT NULL,
  `line_total` decimal(18,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_sale_item`
--

INSERT INTO `table_sale_item` (`id`, `sale_id`, `product_id`, `product_name`, `price`, `qty`, `line_total`) VALUES
(1, 2, 1, 'Roti Tawar', 15000.00, 2, 30000.00),
(2, 7, 2, 'Roti Cokelat', 8000.00, 3, 24000.00),
(4, 1, 3, 'Indomie Goreng', 3500.00, 40, 140000.00),
(5, 4, 5, 'Keripik Kentang', 12000.00, 10, 120000.00),
(6, 7, 6, 'Teh Botol', 5000.00, 3, 15000.00),
(7, 1, 6, 'Teh Botol', 5000.00, 24, 120000.00),
(8, 4, 7, 'Teh Pucuk', 4500.00, 24, 108000.00),
(10, 2, 9, 'Air Mineral 600ml', 3000.00, 6, 18000.00),
(11, 5, 10, 'Pulpen Hitam', 3500.00, 12, 42000.00),
(12, 5, 11, 'Buku Tulis 58 Lbr', 6000.00, 10, 60000.00),
(13, 3, 12, 'Kabel Data USB-C', 25000.00, 5, 125000.00),
(14, 3, 13, 'Earphone', 45000.00, 2, 90000.00),
(23, 6, 3, 'Indomie Goreng', 3500.00, 80, 280000.00),
(24, 6, 8, 'Kopi Susu Kaleng', 9000.00, 24, 216000.00),
(25, 11, 1, 'Roti Tawar', 15000.00, 10, 150000.00),
(26, 12, 3, 'Indomie Goreng', 3500.00, 10, 35000.00);

-- --------------------------------------------------------

--
-- Table structure for table `table_stock_history`
--

CREATE TABLE `table_stock_history` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `change_qty` int(11) NOT NULL,
  `stock_after` int(11) NOT NULL,
  `type` varchar(30) NOT NULL,
  `reference` varchar(60) DEFAULT NULL,
  `note` varchar(250) DEFAULT NULL,
  `user_id` int(11) DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_stock_history`
--

INSERT INTO `table_stock_history` (`id`, `product_id`, `change_qty`, `stock_after`, `type`, `reference`, `note`, `user_id`, `created_at`) VALUES
(1, 1, 38, 38, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(2, 2, 35, 35, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(3, 3, 199, 199, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(4, 4, 150, 150, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(5, 5, 60, 60, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(6, 6, 120, 120, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(7, 7, 90, 90, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(8, 8, 48, 48, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(9, 9, 240, 240, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(10, 10, 198, 198, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(11, 11, 100, 100, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(12, 12, 30, 30, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(13, 13, 8, 8, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(14, 14, 5, 5, 'Stok awal', NULL, 'Data awal', NULL, '2026-12-09 22:47:03'),
(22, 1, 2, 40, 'Hapus penjualan', 'INV-20261209-0009', NULL, 1, '2026-12-10 21:02:05'),
(23, 3, 1, 200, 'Hapus penjualan', 'INV-20261209-0009', NULL, 1, '2026-12-10 21:02:05'),
(24, 10, 2, 200, 'Hapus penjualan', 'INV-20261209-0009', NULL, 1, '2026-12-10 21:02:05'),
(25, 1, -10, 30, 'Penjualan', 'INV-20261210-0011', NULL, 1, '2026-12-10 21:19:37'),
(27, 3, -10, 190, 'Penjualan', 'INV-20261210-0012', NULL, 1, '2026-12-10 22:10:17');

-- --------------------------------------------------------

--
-- Table structure for table `table_sub_category`
--

CREATE TABLE `table_sub_category` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_sub_category`
--

INSERT INTO `table_sub_category` (`id`, `category_id`, `name`) VALUES
(2, 1, 'Mie Instan'),
(1, 1, 'Roti'),
(3, 1, 'Snack'),
(6, 2, 'Air Mineral'),
(5, 2, 'Kopi'),
(4, 2, 'Teh'),
(8, 3, 'Buku'),
(7, 3, 'Pulpen'),
(9, 4, 'Aksesoris HP'),
(10, 4, 'Baterai');

-- --------------------------------------------------------

--
-- Table structure for table `table_user`
--

CREATE TABLE `table_user` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `role_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `table_user`
--

INSERT INTO `table_user` (`id`, `username`, `password_hash`, `full_name`, `is_active`, `role_id`) VALUES
(1, 'admin', '$2b$10$Dtvsp.Zo2O.UI/5WJpu.oedzvE51prtdnR8KWh3vpJIVR/3yVpOti', 'Administrator', 1, 1),
(2, 'kasir', '$2b$10$rLCFSXyfFpgomfGltKdde.hcQAEkvTvKQc/duYE7uaBgSxSqLmS3W', 'Kasir Toko', 1, 2),
(3, 'viewer', '$2a$11$.E9n65x8gBmfqYrBJ0IHPeYk5.fgzclaPQ1lqMAaNDvJjr5q1vBj6', 'Pengamat', 1, 3);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `table_category`
--
ALTER TABLE `table_category`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `table_city`
--
ALTER TABLE `table_city`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_city` (`province_id`,`name`);

--
-- Indexes for table `table_customer`
--
ALTER TABLE `table_customer`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_customer_city` (`city_id`);

--
-- Indexes for table `table_menu`
--
ALTER TABLE `table_menu`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `table_payment_method`
--
ALTER TABLE `table_payment_method`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_payment` (`type`,`name`);

--
-- Indexes for table `table_product`
--
ALTER TABLE `table_product`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `fk_product_sub` (`sub_category_id`);

--
-- Indexes for table `table_province`
--
ALTER TABLE `table_province`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `table_role`
--
ALTER TABLE `table_role`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `table_role_privilege`
--
ALTER TABLE `table_role_privilege`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_rp` (`id_role`,`id_menu`),
  ADD KEY `fk_rp_menu` (`id_menu`);

--
-- Indexes for table `table_sale`
--
ALTER TABLE `table_sale`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoice_no` (`invoice_no`),
  ADD KEY `fk_sale_customer` (`customer_id`),
  ADD KEY `fk_sale_payment` (`payment_method_id`),
  ADD KEY `fk_sale_user` (`user_id`);

--
-- Indexes for table `table_sale_item`
--
ALTER TABLE `table_sale_item`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_item_sale` (`sale_id`),
  ADD KEY `fk_item_product` (`product_id`);

--
-- Indexes for table `table_stock_history`
--
ALTER TABLE `table_stock_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_stock_product` (`product_id`,`created_at`),
  ADD KEY `fk_stock_user` (`user_id`);

--
-- Indexes for table `table_sub_category`
--
ALTER TABLE `table_sub_category`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_sub` (`category_id`,`name`);

--
-- Indexes for table `table_user`
--
ALTER TABLE `table_user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `fk_user_role` (`role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `table_category`
--
ALTER TABLE `table_category`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `table_city`
--
ALTER TABLE `table_city`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `table_customer`
--
ALTER TABLE `table_customer`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `table_menu`
--
ALTER TABLE `table_menu`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `table_payment_method`
--
ALTER TABLE `table_payment_method`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `table_product`
--
ALTER TABLE `table_product`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `table_province`
--
ALTER TABLE `table_province`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `table_role`
--
ALTER TABLE `table_role`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `table_role_privilege`
--
ALTER TABLE `table_role_privilege`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT for table `table_sale`
--
ALTER TABLE `table_sale`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `table_sale_item`
--
ALTER TABLE `table_sale_item`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT for table `table_stock_history`
--
ALTER TABLE `table_stock_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `table_sub_category`
--
ALTER TABLE `table_sub_category`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `table_user`
--
ALTER TABLE `table_user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `table_city`
--
ALTER TABLE `table_city`
  ADD CONSTRAINT `fk_city_province` FOREIGN KEY (`province_id`) REFERENCES `table_province` (`id`);

--
-- Constraints for table `table_customer`
--
ALTER TABLE `table_customer`
  ADD CONSTRAINT `fk_customer_city` FOREIGN KEY (`city_id`) REFERENCES `table_city` (`id`);

--
-- Constraints for table `table_product`
--
ALTER TABLE `table_product`
  ADD CONSTRAINT `fk_product_sub` FOREIGN KEY (`sub_category_id`) REFERENCES `table_sub_category` (`id`);

--
-- Constraints for table `table_role_privilege`
--
ALTER TABLE `table_role_privilege`
  ADD CONSTRAINT `fk_rp_menu` FOREIGN KEY (`id_menu`) REFERENCES `table_menu` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_rp_role` FOREIGN KEY (`id_role`) REFERENCES `table_role` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `table_sale`
--
ALTER TABLE `table_sale`
  ADD CONSTRAINT `fk_sale_customer` FOREIGN KEY (`customer_id`) REFERENCES `table_customer` (`id`),
  ADD CONSTRAINT `fk_sale_payment` FOREIGN KEY (`payment_method_id`) REFERENCES `table_payment_method` (`id`),
  ADD CONSTRAINT `fk_sale_user` FOREIGN KEY (`user_id`) REFERENCES `table_user` (`id`);

--
-- Constraints for table `table_sale_item`
--
ALTER TABLE `table_sale_item`
  ADD CONSTRAINT `fk_item_product` FOREIGN KEY (`product_id`) REFERENCES `table_product` (`id`),
  ADD CONSTRAINT `fk_item_sale` FOREIGN KEY (`sale_id`) REFERENCES `table_sale` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `table_stock_history`
--
ALTER TABLE `table_stock_history`
  ADD CONSTRAINT `fk_stock_product` FOREIGN KEY (`product_id`) REFERENCES `table_product` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_stock_user` FOREIGN KEY (`user_id`) REFERENCES `table_user` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `table_sub_category`
--
ALTER TABLE `table_sub_category`
  ADD CONSTRAINT `fk_sub_category` FOREIGN KEY (`category_id`) REFERENCES `table_category` (`id`);

--
-- Constraints for table `table_user`
--
ALTER TABLE `table_user`
  ADD CONSTRAINT `fk_user_role` FOREIGN KEY (`role_id`) REFERENCES `table_role` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
