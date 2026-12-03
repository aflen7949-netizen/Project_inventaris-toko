USE inventaris_toko;

-- 1. ALTER TABLE ADD: kolom baru stok_minimum setelah kolom stok
ALTER TABLE barang ADD COLUMN stok_minimum INT NOT NULL DEFAULT 5 AFTER stok;

-- 2. UPDATE dengan WHERE: makanan butuh stok minimum lebih tinggi
SELECT id, nama, stok_minimum FROM barang WHERE kategori_id = 2;
UPDATE barang SET stok_minimum = 10 WHERE kategori_id = 2;
SELECT id, nama, stok, stok_minimum FROM barang WHERE kategori_id = 2;

-- 3. ALTER TABLE MODIFY dan RENAME COLUMN
ALTER TABLE pelanggan MODIFY alamat VARCHAR(250) NULL;
ALTER TABLE pelanggan RENAME COLUMN telepon TO no_hp;
ALTER TABLE pelanggan RENAME COLUMN no_hp TO telepon;

-- 4. INSERT satu baris (id dibuat AUTO_INCREMENT)
INSERT INTO barang (kode, nama, kategori_id, harga, stok, satuan)
VALUES ('ATK-004', 'Penggaris 30 cm', 1, 7000, 10, 'pcs');
SELECT LAST_INSERT_ID() AS id_baru;

-- 5. INSERT beberapa baris sekaligus
INSERT INTO pelanggan (kode, nama, telepon, tanggal_daftar) VALUES
('PLG-009', 'Lina Marlina', '081234567809', '2026-11-15'),
('PLG-010', 'Rudi Hartono', '081234567810', '2026-11-16');

-- 6. UPDATE: ubah harga; UPDATE dengan rumus: tambah stok
UPDATE barang SET harga = 7500 WHERE kode = 'ATK-004';
UPDATE barang SET stok = stok + 24 WHERE id = 2;
SELECT id, kode, nama, harga, stok FROM barang WHERE id IN (2, 13);

-- 7. DELETE dengan WHERE
DELETE FROM pelanggan WHERE kode IN ('PLG-009', 'PLG-010');
DELETE FROM barang WHERE kode = 'ATK-004';
SELECT COUNT(*) AS jumlah_barang FROM barang;

-- 8. Mode aman: UPDATE/DELETE tanpa WHERE pada kunci ditolak (ERROR 1175)
SET SQL_SAFE_UPDATES = 1;
UPDATE barang SET satuan = 'pcs';
SET SQL_SAFE_UPDATES = 0;

-- 9. ALTER TABLE DROP COLUMN
ALTER TABLE barang DROP COLUMN stok_minimum;
DESCRIBE barang;