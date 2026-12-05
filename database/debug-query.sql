-- =====================================================================
-- Berkas: database/debug-query.sql
-- Tujuan: 10 query bermasalah dan perbaikannya (D01 - D10)
-- =====================================================================

USE inventaris_toko;

-- D01. Jumlah barang per kategori beserta nama barangnya
-- SALAH: nama barang tidak teragregasi/tidak ikut GROUP BY (ERROR 1055 di MySQL 8; nama sembarang di MariaDB)
-- SELECT kategori_id, nama, COUNT(*) AS jumlah FROM barang GROUP BY kategori_id;
-- BENAR:
SELECT kategori_id, COUNT(*) AS jumlah FROM barang GROUP BY kategori_id;

-- D02. Kategori dengan total stok di atas 100
-- SALAH: memakai fungsi agregat SUM() di klausa WHERE (ERROR 1111)
-- SELECT kategori_id, SUM(stok) AS total FROM barang WHERE SUM(stok) > 100 GROUP BY kategori_id;
-- BENAR:
SELECT kategori_id, SUM(stok) AS total FROM barang GROUP BY kategori_id HAVING SUM(stok) > 100;

-- D03. Pelanggan yang belum pernah bertransaksi
-- SALAH: NOT IN menghasilkan kosong bila subquery mengandung nilai NULL
-- SELECT kode, nama FROM pelanggan WHERE id NOT IN (SELECT pelanggan_id FROM transaksi);
-- BENAR:
SELECT p.kode, p.nama FROM pelanggan p WHERE NOT EXISTS (SELECT 1 FROM transaksi t WHERE t.pelanggan_id = p.id);

-- D04. Semua kategori beserta barang yang stoknya masih ada (kategori kosong tetap tampil)
-- SALAH: filter b.stok > 0 di WHERE membuang baris NULL sehingga kategori kosong hilang
-- SELECT k.nama AS kategori, b.nama AS barang FROM kategori k LEFT JOIN barang b ON b.kategori_id = k.id WHERE b.stok > 0 ORDER BY k.nama, b.nama;
-- BENAR: syarat stok diletakkan di kondisi ON pada LEFT JOIN
SELECT k.nama AS kategori, b.nama AS barang FROM kategori k LEFT JOIN barang b ON b.kategori_id = k.id AND b.stok > 0 ORDER BY k.nama, b.nama;

-- D05. Daftar barang dengan nama kategori
-- SALAH: nama kolom ambigu (nama ada di barang dan kategori) serta alias kategori belum tepat
-- SELECT id, nama, nama FROM barang b INNER JOIN kategori k ON k.id = b.kategori_id;
-- BENAR:
SELECT b.id, b.nama, k.nama AS kategori FROM barang b INNER JOIN kategori k ON k.id = b.kategori_id ORDER BY b.id;

-- D06. Jumlah barang di setiap kategori, termasuk yang kosong
-- SALAH: COUNT(*) menghitung baris pasangan NULL sebagai 1 untuk kategori kosong
-- SELECT k.nama, COUNT(*) AS jumlah FROM kategori k LEFT JOIN barang b ON b.kategori_id = k.id GROUP BY k.id, k.nama ORDER BY k.id;
-- BENAR: hitung kolom kunci tabel kanan dengan COUNT(b.id)
SELECT k.nama, COUNT(b.id) AS jumlah FROM kategori k LEFT JOIN barang b ON b.kategori_id = k.id GROUP BY k.id, k.nama ORDER BY k.id;

-- D07. Barang yang namanya mengandung "sabun"
-- SALAH: LIKE tanpa wildcard % hanya mencocokkan teks persis 'sabun'
-- SELECT kode, nama FROM barang WHERE nama LIKE 'sabun';
-- BENAR:
SELECT kode, nama FROM barang WHERE nama LIKE '%sabun%';

-- D08. Barang Makanan atau Minuman yang stoknya di bawah 10
-- SALAH: prioritas OR dan AND tanpa tanda kurung membuat stok < 10 hanya berlaku pada kategori_id = 3
-- SELECT kode, nama, stok FROM barang WHERE kategori_id = 2 OR kategori_id = 3 AND stok < 10;
-- BENAR:
SELECT kode, nama, stok FROM barang WHERE (kategori_id = 2 OR kategori_id = 3) AND stok < 10;

-- D09. Transaksi tanggal 2 November 2026
-- SALAH: perbandingan sama dengan (=) pada kolom DATETIME jarang cocok bila ada komponen jam/menit/detik
-- SELECT nomor, total FROM transaksi WHERE waktu = '2026-11-02';
-- BENAR: gunakan rentang waktu dari awal hari hingga sebelum hari berikutnya
SELECT nomor, total FROM transaksi WHERE waktu >= '2026-11-02' AND waktu < '2026-11-03';

-- D10. Total penjualan ke pelanggan umum
-- SALAH: nilai NULL tidak bisa dibandingkan dengan operator =
-- SELECT SUM(total) AS penjualan_umum FROM transaksi WHERE pelanggan_id = NULL;
-- BENAR:
SELECT SUM(total) AS penjualan_umum FROM transaksi WHERE pelanggan_id IS NULL;