-- =====================================================================
-- Berkas: database/transaksi-penjualan.sql
-- Tujuan: Menguji 4 skenario transaksi penjualan (COMMIT vs ROLLBACK)
-- Jalankan dengan: mysql -u root -p --force < database/transaksi-penjualan.sql
-- =====================================================================

USE inventaris_toko;

-- ---------------------------------------------------------------------
-- Skenario 1: Penjualan berhasil, semua langkah tersimpan bersama (COMMIT)
-- Maya Sari membeli 2 Teh Botol (id=8) dan 3 Kopi Sachet (id=9), bayar QRIS
-- ---------------------------------------------------------------------
START TRANSACTION;

INSERT INTO transaksi (nomor, waktu, pelanggan_id, metode, subtotal, persen_diskon, diskon, total, bayar, kembalian)
VALUES ('TRX-20261118-001', '2026-11-18 10:00:00', 7, 'qris', 18000, 0, 0, 18000, 18000, 0);

SET @trx = LAST_INSERT_ID();

INSERT INTO detail_transaksi (transaksi_id, barang_id, jumlah, harga, subtotal)
VALUES
    (@trx, 8, 2, 6000, 12000),
    (@trx, 9, 3, 2000, 6000);

UPDATE barang SET stok = stok - 2 WHERE id = 8;
UPDATE barang SET stok = stok - 3 WHERE id = 9;

COMMIT;

SELECT id, nama, stok FROM barang WHERE id IN (8, 9);

-- ---------------------------------------------------------------------
-- Skenario 2: Stok tidak cukup (ROLLBACK)
-- Pembeli umum ingin 10 Pasta Gigi (id=11), padahal stok hanya 3
-- ---------------------------------------------------------------------
START TRANSACTION;

INSERT INTO transaksi (nomor, waktu, pelanggan_id, metode, subtotal, persen_diskon, diskon, total, bayar, kembalian)
VALUES ('TRX-20261118-002', '2026-11-18 10:05:00', NULL, 'tunai', 120000, 10, 12000, 108000, 110000, 2000);

SET @trx = LAST_INSERT_ID();

INSERT INTO detail_transaksi (transaksi_id, barang_id, jumlah, harga, subtotal)
VALUES (@trx, 11, 10, 12000, 120000);

-- Gagal karena stok menjadi -7 dan melanggar check constraint ck_barang_stok
UPDATE barang SET stok = stok - 10 WHERE id = 11;

ROLLBACK;

SELECT nomor FROM transaksi WHERE nomor LIKE 'TRX-20261118%';
SELECT id, nama, stok FROM barang WHERE id = 11;

-- ---------------------------------------------------------------------
-- Skenario 3: TANPA transaksi (autocommit)
-- Struk tersimpan walau pengurangan stok gagal
-- ---------------------------------------------------------------------
INSERT INTO transaksi (nomor, waktu, pelanggan_id, metode, subtotal, persen_diskon, diskon, total, bayar, kembalian)
VALUES ('TRX-20261118-003', '2026-11-18 10:10:00', NULL, 'tunai', 120000, 10, 12000, 108000, 110000, 2000);

UPDATE barang SET stok = stok - 10 WHERE id = 11;

SELECT nomor, total FROM transaksi WHERE nomor LIKE 'TRX-20261118%';

-- ---------------------------------------------------------------------
-- Skenario 4: Penjaga stok dengan WHERE stok >= jumlah & ROW_COUNT()
-- ---------------------------------------------------------------------
START TRANSACTION;

UPDATE barang SET stok = stok - 10 WHERE id = 11 AND stok >= 10;

SELECT ROW_COUNT() AS baris_berubah;

-- Karena baris_berubah = 0 (stok tidak cukup), aplikasi membatalkan transaksi
ROLLBACK;

-- Bersihkan struk yatim dari Skenario 3
DELETE FROM transaksi WHERE nomor = 'TRX-20261118-003';