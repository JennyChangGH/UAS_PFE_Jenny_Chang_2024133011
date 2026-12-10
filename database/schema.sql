CREATE DATABASE IF NOT EXISTS uas_pfe_2024133011_jenny_chang
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE uas_pfe_2024133011_jenny_chang;
SET NAMES utf8mb4;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS table_stock_history, table_sale_item, table_sale, table_role_privilege, table_role, table_menu, table_user,
    table_product, table_sub_category, table_category,
    table_customer, table_city, table_province, table_payment_method;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE table_role (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(250) NULL
);

CREATE TABLE table_user (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    is_active     TINYINT(1)   NOT NULL DEFAULT 1,
    role_id       INT          NOT NULL,
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES table_role(id)
);

CREATE TABLE table_menu (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    menu_name  VARCHAR(100) NOT NULL,
    url_menu   VARCHAR(100) NOT NULL,
    parent_id  INT          NOT NULL DEFAULT 0,
    sort_order INT          NOT NULL DEFAULT 0,
    is_active  TINYINT(1)   NOT NULL DEFAULT 1
);

CREATE TABLE table_role_privilege (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    id_role    INT        NOT NULL,
    id_menu    INT        NOT NULL,
    can_read   TINYINT(1) NOT NULL DEFAULT 0,
    can_create TINYINT(1) NOT NULL DEFAULT 0,
    can_update TINYINT(1) NOT NULL DEFAULT 0,
    can_delete TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_rp_role FOREIGN KEY (id_role) REFERENCES table_role(id) ON DELETE CASCADE,
    CONSTRAINT fk_rp_menu FOREIGN KEY (id_menu) REFERENCES table_menu(id) ON DELETE CASCADE,
    CONSTRAINT uq_rp UNIQUE (id_role, id_menu)
);

CREATE TABLE table_category (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE table_sub_category (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT          NOT NULL,
    name        VARCHAR(100) NOT NULL,
    CONSTRAINT fk_sub_category FOREIGN KEY (category_id) REFERENCES table_category(id),
    CONSTRAINT uq_sub UNIQUE (category_id, name)
);

CREATE TABLE table_product (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    code            VARCHAR(20)   NOT NULL UNIQUE,
    name            VARCHAR(150)  NOT NULL,
    sub_category_id INT           NOT NULL,
    unit            VARCHAR(20)   NOT NULL DEFAULT 'pcs',
    price           DECIMAL(18,2) NOT NULL DEFAULT 0,
    stock           INT           NOT NULL DEFAULT 0,
    CONSTRAINT fk_product_sub FOREIGN KEY (sub_category_id) REFERENCES table_sub_category(id)
);

CREATE TABLE table_province (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE table_city (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    province_id INT          NOT NULL,
    name        VARCHAR(100) NOT NULL,
    CONSTRAINT fk_city_province FOREIGN KEY (province_id) REFERENCES table_province(id),
    CONSTRAINT uq_city UNIQUE (province_id, name)
);

CREATE TABLE table_customer (
    id      INT AUTO_INCREMENT PRIMARY KEY,
    name    VARCHAR(150) NOT NULL,
    phone   VARCHAR(30)  NULL,
    address VARCHAR(250) NULL,
    city_id INT          NOT NULL,
    CONSTRAINT fk_customer_city FOREIGN KEY (city_id) REFERENCES table_city(id)
);

CREATE TABLE table_payment_method (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(30)  NOT NULL,
    name VARCHAR(100) NOT NULL,
    CONSTRAINT uq_payment UNIQUE (type, name)
);

CREATE TABLE table_sale (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    invoice_no        VARCHAR(40)   NOT NULL UNIQUE,
    sale_date         DATETIME      NOT NULL,
    customer_id       INT           NOT NULL,
    payment_method_id INT           NOT NULL,
    user_id           INT           NOT NULL,
    subtotal          DECIMAL(18,2) NOT NULL DEFAULT 0,
    discount_percent  DECIMAL(5,2)  NOT NULL DEFAULT 0,
    discount_amount   DECIMAL(18,2) NOT NULL DEFAULT 0,
    ppn_rate          DECIMAL(5,2)  NOT NULL DEFAULT 2.50,
    ppn_amount        DECIMAL(18,2) NOT NULL DEFAULT 0,
    total             DECIMAL(18,2) NOT NULL DEFAULT 0,
    paid_amount       DECIMAL(18,2) NOT NULL DEFAULT 0,
    change_amount     DECIMAL(18,2) NOT NULL DEFAULT 0,
    note              VARCHAR(250)  NULL,
    CONSTRAINT fk_sale_customer FOREIGN KEY (customer_id) REFERENCES table_customer(id),
    CONSTRAINT fk_sale_payment  FOREIGN KEY (payment_method_id) REFERENCES table_payment_method(id),
    CONSTRAINT fk_sale_user     FOREIGN KEY (user_id) REFERENCES table_user(id)
);

CREATE TABLE table_sale_item (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    sale_id      INT           NOT NULL,
    product_id   INT           NOT NULL,
    product_name VARCHAR(150)  NOT NULL,
    price        DECIMAL(18,2) NOT NULL,
    qty          INT           NOT NULL,
    line_total   DECIMAL(18,2) NOT NULL,
    CONSTRAINT fk_item_sale    FOREIGN KEY (sale_id) REFERENCES table_sale(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES table_product(id)
);

CREATE TABLE table_stock_history (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    product_id  INT          NOT NULL,
    change_qty  INT          NOT NULL,
    stock_after INT          NOT NULL,
    type        VARCHAR(30)  NOT NULL,
    reference   VARCHAR(60)  NULL,
    note        VARCHAR(250) NULL,
    user_id     INT          NULL,
    created_at  DATETIME     NOT NULL,
    INDEX idx_stock_product (product_id, created_at),
    CONSTRAINT fk_stock_product FOREIGN KEY (product_id) REFERENCES table_product(id) ON DELETE CASCADE,
    CONSTRAINT fk_stock_user    FOREIGN KEY (user_id)    REFERENCES table_user(id) ON DELETE SET NULL
);

INSERT INTO table_menu (id, menu_name, url_menu, parent_id, sort_order) VALUES
 (1,  'Transaksi',         '#',                0,  1),
 (2,  'Transaksi Baru',    '/pos',             1,  1),
 (3,  'Daftar Penjualan',  '/sales',           1,  2),
 (4,  'Laporan Penjualan', '/reports',         1,  3),
 (5,  'Master Data',       '#',                0,  2),
 (6,  'Produk',            '/products',        5,  1),
 (7,  'Kategori',          '/categories',      5,  2),
 (8,  'Sub Kategori',      '/sub-categories',  5,  3),
 (9,  'Pelanggan',         '/customers',       5,  4),
 (10, 'Provinsi',          '/provinces',       5,  5),
 (11, 'Kota',              '/cities',          5,  6),
 (12, 'Metode Pembayaran', '/payment-methods', 5,  7),
 (13, 'Pengaturan',        '#',                0,  3),
 (14, 'Manajemen User',    '/users',           13, 1),
 (15, 'Manajemen Role',    '/roles',           13, 2);

INSERT INTO table_role (id, name, description) VALUES
 (1, 'Administrator', 'Akses penuh ke semua menu'),
 (2, 'Kasir',         'Membuat dan mengubah penjualan, mengelola pelanggan'),
 (3, 'Pengamat',      'Hanya melihat data penjualan dan laporan'),
 (4, 'Gudang',        'Mengelola produk, kategori, dan sub kategori');

INSERT INTO table_user (id, username, password_hash, full_name, role_id) VALUES
 (1, 'admin',  '$2b$10$Dtvsp.Zo2O.UI/5WJpu.oedzvE51prtdnR8KWh3vpJIVR/3yVpOti', 'Administrator', 1),
 (2, 'kasir',  '$2b$10$rLCFSXyfFpgomfGltKdde.hcQAEkvTvKQc/duYE7uaBgSxSqLmS3W', 'Kasir Toko',    2),
 (3, 'viewer', '$2b$10$aEemEZTvOOqZQmuuYZJW9.1E.5FcfXI7Hi6ZD00s..qjA.xP6AqT6', 'Pengamat',      3);

INSERT INTO table_role_privilege (id_role, id_menu, can_read, can_create, can_update, can_delete)
SELECT 1, id, 1, 1, 1, 1 FROM table_menu WHERE url_menu <> '#';

INSERT INTO table_role_privilege (id_role, id_menu, can_read, can_create, can_update, can_delete) VALUES
 (2, 2, 1, 1, 0, 0), (2, 3, 1, 0, 1, 0), (2, 6, 1, 0, 0, 0), (2, 9, 1, 1, 1, 0),
 (3, 3, 1, 0, 0, 0), (3, 4, 1, 0, 0, 0), (3, 6, 1, 0, 0, 0), (3, 7, 1, 0, 0, 0), (3, 9, 1, 0, 0, 0),
 (4, 6, 1, 1, 1, 1), (4, 7, 1, 1, 1, 1), (4, 8, 1, 1, 1, 1), (4, 9, 1, 0, 0, 0);

INSERT INTO table_category (id, name) VALUES (1, 'Makanan'), (2, 'Minuman'), (3, 'Alat Tulis'), (4, 'Elektronik');

INSERT INTO table_sub_category (id, category_id, name) VALUES
 (1, 1, 'Roti'), (2, 1, 'Mie Instan'), (3, 1, 'Snack'),
 (4, 2, 'Teh'), (5, 2, 'Kopi'), (6, 2, 'Air Mineral'),
 (7, 3, 'Pulpen'), (8, 3, 'Buku'),
 (9, 4, 'Aksesoris HP'), (10, 4, 'Baterai');

INSERT INTO table_product (id, code, name, sub_category_id, unit, price, stock) VALUES
 (1,  'PRD-001', 'Roti Tawar',          1,  'bungkus', 15000, 40),
 (2,  'PRD-002', 'Roti Cokelat',        1,  'pcs',      8000, 35),
 (3,  'PRD-003', 'Indomie Goreng',      2,  'pcs',      3500, 200),
 (4,  'PRD-004', 'Mie Sedaap Soto',     2,  'pcs',      3200, 150),
 (5,  'PRD-005', 'Keripik Kentang',     3,  'bungkus', 12000, 60),
 (6,  'PRD-006', 'Teh Botol',           4,  'botol',    5000, 120),
 (7,  'PRD-007', 'Teh Pucuk',           4,  'botol',    4500, 90),
 (8,  'PRD-008', 'Kopi Susu Kaleng',    5,  'kaleng',   9000, 48),
 (9,  'PRD-009', 'Air Mineral 600ml',   6,  'botol',    3000, 240),
 (10, 'PRD-010', 'Pulpen Hitam',        7,  'pcs',      3500, 200),
 (11, 'PRD-011', 'Buku Tulis 58 Lbr',   8,  'pcs',      6000, 100),
 (12, 'PRD-012', 'Kabel Data USB-C',    9,  'pcs',     25000, 30),
 (13, 'PRD-013', 'Earphone',            9,  'pcs',     45000, 8),
 (14, 'PRD-014', 'Baterai AA (isi 2)', 10,  'pak',     14000, 5);

INSERT INTO table_province (id, name) VALUES (1, 'Kepulauan Riau'), (2, 'DKI Jakarta'), (3, 'Jawa Barat'), (4, 'Sumatera Utara');

INSERT INTO table_city (id, province_id, name) VALUES
 (1, 1, 'Batam'), (2, 1, 'Tanjungpinang'),
 (3, 2, 'Jakarta Pusat'), (4, 2, 'Jakarta Selatan'),
 (5, 3, 'Bandung'), (6, 3, 'Bekasi'),
 (7, 4, 'Medan'), (8, 4, 'Binjai');

INSERT INTO table_customer (id, name, phone, address, city_id) VALUES
 (1, 'Pelanggan Umum',    NULL,           NULL,                    1),
 (2, 'Toko Maju Jaya',    '081234567801', 'Jl. Nagoya No. 10',     1),
 (3, 'Warung Bu Sari',    '081234567802', 'Jl. Merdeka No. 5',     2),
 (4, 'CV Sentosa Abadi',  '081234567803', 'Jl. Sudirman No. 21',   4),
 (5, 'Budi Santoso',      '081234567804', 'Jl. Braga No. 7',       5),
 (6, 'Koperasi Sejahtera','081234567805', 'Jl. Gatot Subroto 88',  7);

INSERT INTO table_payment_method (id, type, name) VALUES
 (1, 'Tunai', 'Cash'),
 (2, 'Transfer Bank', 'BCA'), (3, 'Transfer Bank', 'Mandiri'), (4, 'Transfer Bank', 'BNI'),
 (5, 'E-Wallet', 'GoPay'), (6, 'E-Wallet', 'OVO'), (7, 'E-Wallet', 'DANA'),
 (8, 'Kartu', 'Debit'), (9, 'Kartu', 'Kredit');

INSERT INTO table_sale (id, invoice_no, sale_date, customer_id, payment_method_id, user_id, discount_percent) VALUES
 (1, 'INV-CONTOH-0001', NOW() - INTERVAL 6 DAY, 2, 2, 2, 0),
 (2, 'INV-CONTOH-0002', NOW() - INTERVAL 5 DAY, 1, 1, 2, 0),
 (3, 'INV-CONTOH-0003', NOW() - INTERVAL 4 DAY, 4, 3, 1, 5),
 (4, 'INV-CONTOH-0004', NOW() - INTERVAL 3 DAY, 3, 5, 2, 0),
 (5, 'INV-CONTOH-0005', NOW() - INTERVAL 2 DAY, 5, 8, 2, 0),
 (6, 'INV-CONTOH-0006', NOW() - INTERVAL 1 DAY, 6, 4, 1, 10),
 (7, 'INV-CONTOH-0007', NOW(),                  1, 1, 2, 0);

INSERT INTO table_sale_item (sale_id, product_id, product_name, price, qty, line_total)
SELECT x.sale_id, p.id, p.name, p.price, x.qty, p.price * x.qty
FROM (
  SELECT 1 sale_id, 3 product_id, 40 qty UNION ALL SELECT 1, 6, 24 UNION ALL
  SELECT 2, 1, 2  UNION ALL SELECT 2, 9, 6   UNION ALL
  SELECT 3, 12, 5 UNION ALL SELECT 3, 13, 2  UNION ALL
  SELECT 4, 5, 10 UNION ALL SELECT 4, 7, 24  UNION ALL
  SELECT 5, 10, 12 UNION ALL SELECT 5, 11, 10 UNION ALL
  SELECT 6, 3, 80 UNION ALL SELECT 6, 8, 24  UNION ALL
  SELECT 7, 2, 3  UNION ALL SELECT 7, 6, 3
) x JOIN table_product p ON p.id = x.product_id;

UPDATE table_sale s
JOIN (SELECT sale_id, SUM(line_total) subtotal FROM table_sale_item GROUP BY sale_id) i ON i.sale_id = s.id
SET s.subtotal = i.subtotal,
    s.discount_amount = ROUND(i.subtotal * s.discount_percent / 100, 2);
UPDATE table_sale SET ppn_amount = ROUND((subtotal - discount_amount) * ppn_rate / 100, 2);
UPDATE table_sale SET total = subtotal - discount_amount + ppn_amount;
UPDATE table_sale SET paid_amount = total;

INSERT INTO table_stock_history (product_id, change_qty, stock_after, type, note, created_at)
SELECT id, stock, stock, 'Stok awal', 'Data awal', NOW() FROM table_product;
