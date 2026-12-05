-- =====================================================================
-- Berkas: database/objek.sql
-- Tujuan: Membuat VIEW dan INDEX pada database inventaris_toko
-- =====================================================================

USE inventaris_toko;

-- 1. VIEW daftar barang lengkap beserta nama kategori dan nilai persediaan
CREATE OR REPLACE VIEW v_barang_lengkap AS
SELECT
    b.id,
    b.kode,
    b.nama,
    b.kategori_id,
    k.nama AS kategori,
    b.harga,
    b.stok,
    b.satuan,
    b.harga * b.stok AS nilai_persediaan
FROM barang b
INNER JOIN kategori k ON k.id = b.kategori_id;

-- 2. VIEW rekap penjualan harian
CREATE OR REPLACE VIEW v_penjualan_harian AS
SELECT
    DATE(waktu) AS tanggal,
    COUNT(*) AS transaksi,
    SUM(total) AS penjualan
FROM transaksi
GROUP BY DATE(waktu);

-- Contoh penggunaan VIEW
SELECT kode, nama, kategori, stok
FROM v_barang_lengkap
WHERE stok < 10
ORDER BY stok, nama;

SELECT *
FROM v_penjualan_harian
WHERE penjualan >= 90000
ORDER BY tanggal;

-- 3. INDEX untuk optimasi pencarian dan pengurutan
CREATE INDEX idx_barang_nama ON barang (nama);
CREATE INDEX idx_transaksi_waktu ON transaksi (waktu);

-- Memeriksa index dan rencana eksekusi query (EXPLAIN)
SHOW INDEX FROM barang;

EXPLAIN SELECT kode, nama FROM barang WHERE kode = 'KBR-002';
EXPLAIN SELECT kode, nama FROM barang WHERE nama LIKE 'Sabun%';
EXPLAIN SELECT kode, nama FROM barang WHERE nama LIKE '%sabun%';