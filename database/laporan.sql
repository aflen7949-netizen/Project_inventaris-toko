-- =====================================================================
-- Berkas: database/laporan.sql
-- Tujuan: 22 query laporan (L01-L20 utama + L21-L22 tantangan)
-- Database: inventaris_toko
-- =====================================================================

USE inventaris_toko;

-- =====================================================================
-- A. Penyaringan dan Pengurutan (L01 - L04)
-- =====================================================================

-- L01. Pertanyaan: Tampilkan barang yang hampir habis (stok 1 sampai 9, di luar stok 0 yang sudah masuk laporan habis).
-- Penjelasan: Operator BETWEEN mencakup kedua batas nilai (1 dan 9), lalu diurutkan berdasarkan stok dan nama.
-- Halaman: Dasbor admin (P16).
SELECT kode, nama, stok
FROM barang
WHERE stok BETWEEN 1 AND 9
ORDER BY stok, nama;

-- L02. Pertanyaan: Tampilkan barang yang namanya mengandung kata "sabun" (tanpa membedakan huruf besar/kecil).
-- Penjelasan: Wildcard % mencocokkan nol atau lebih karakter di awal/akhir kata; collation utf8mb4_unicode_ci tidak membedakan huruf besar/kecil.
-- Halaman: Pencarian katalog dan admin (P15).
SELECT kode, nama, harga
FROM barang
WHERE nama LIKE '%sabun%'
ORDER BY nama;

-- L03. Pertanyaan: Tampilkan barang berharga 3.000 sampai 8.000 dari kategori Makanan (2) atau Minuman (3).
-- Penjelasan: Menggabungkan BETWEEN untuk rentang harga dan IN untuk mencocokkan daftar kategori sekaligus.
-- Halaman: Katalog / penyaringan produk.
SELECT kode, nama, kategori_id, harga
FROM barang
WHERE harga BETWEEN 3000 AND 8000
  AND kategori_id IN (2, 3)
ORDER BY harga DESC, nama;

-- L04. Pertanyaan: Tampilkan halaman 2 daftar barang, 5 barang per halaman, diurutkan menurut nama.
-- Penjelasan: LIMIT membatasi 5 baris per halaman, sedangkan OFFSET 5 melewati 5 baris pertama (halaman 1).
-- Halaman: Pagination server di P15.
SELECT id, kode, nama
FROM barang
ORDER BY nama
LIMIT 5 OFFSET 5;

-- =====================================================================
-- B. Agregasi dan Pengelompokan (L05 - L09)
-- =====================================================================

-- L05. Pertanyaan: Tampilkan ringkasan persediaan: jumlah jenis barang, total unit, nilai persediaan, serta harga termurah, termahal, dan rata-rata.
-- Penjelasan: Menggunakan fungsi agregat COUNT, SUM, MIN, MAX, dan AVG (dibulatkan 2 desimal dengan ROUND) pada tabel barang.
-- Halaman: Dasbor admin.
SELECT
    COUNT(*) AS jenis_barang,
    SUM(stok) AS total_unit,
    SUM(harga * stok) AS nilai_persediaan,
    MIN(harga) AS termurah,
    MAX(harga) AS termahal,
    ROUND(AVG(harga), 2) AS rata_rata_harga
FROM barang;

-- L06. Pertanyaan: Tampilkan stok dan nilai persediaan per kategori, termasuk kategori yang belum memiliki barang.
-- Penjelasan: LEFT JOIN mempertahankan semua kategori (termasuk Bumbu Dapur); COUNT(b.id) menghitung barang cocok dan COALESCE mengganti NULL menjadi 0.
-- Halaman: Halaman Laporan (P16).
SELECT
    k.nama AS kategori,
    COUNT(b.id) AS jenis_barang,
    COALESCE(SUM(b.stok), 0) AS total_stok,
    COALESCE(SUM(b.harga * b.stok), 0) AS nilai_persediaan
FROM kategori k
LEFT JOIN barang b ON b.kategori_id = k.id
GROUP BY k.id, k.nama
ORDER BY nilai_persediaan DESC;

-- L07. Pertanyaan: Tampilkan kategori yang punya lebih dari 2 barang dengan stok di bawah 50.
-- Penjelasan: WHERE menyaring baris (stok < 50) sebelum dikelompokkan, sedangkan HAVING menyaring kelompok hasil agregasi (COUNT(*) > 2).
-- Halaman: Analisis stok rendah.
SELECT
    kategori_id,
    COUNT(*) AS barang_stok_rendah
FROM barang
WHERE stok < 50
GROUP BY kategori_id
HAVING COUNT(*) > 2;

-- L08. Pertanyaan: Tampilkan penjualan per hari: jumlah transaksi, total penjualan, dan rata-rata per transaksi.
-- Penjelasan: DATE(waktu) mengambil bagian tanggal dari DATETIME untuk pengelompokan harian beserta agregat COUNT, SUM, dan ROUND(AVG(...), 2).
-- Halaman: Halaman Laporan (P16).
SELECT
    DATE(waktu) AS tanggal,
    COUNT(*) AS transaksi,
    SUM(total) AS penjualan,
    ROUND(AVG(total), 2) AS rata_rata
FROM transaksi
GROUP BY DATE(waktu)
ORDER BY tanggal;

-- L09. Pertanyaan: Tampilkan penjualan per bulan dan metode pembayaran.
-- Penjelasan: DATE_FORMAT(waktu, '%Y-%m') membentuk format tahun-bulan ('2026-11') dan dikelompokkan bersama kolom metode.
-- Halaman: Laporan penjualan bulanan.
SELECT
    DATE_FORMAT(waktu, '%Y-%m') AS bulan,
    metode,
    COUNT(*) AS transaksi,
    SUM(total) AS penjualan
FROM transaksi
GROUP BY bulan, metode
ORDER BY bulan, metode;

-- =====================================================================
-- C. JOIN (L10 - L16)
-- =====================================================================

-- L10. Pertanyaan: Tampilkan daftar barang beserta nama kategorinya.
-- Penjelasan: INNER JOIN hanya mengembalikan pasangan baris yang cocok antara barang dan kategori.
-- Halaman: Tabel /admin/barang (P15).
SELECT
    b.kode,
    b.nama,
    k.nama AS kategori,
    b.harga,
    b.stok
FROM barang b
INNER JOIN kategori k ON k.id = b.kategori_id
ORDER BY k.nama, b.nama;

-- L11. Pertanyaan: Tampilkan kategori yang belum memiliki barang.
-- Penjelasan: Pola anti-join menggunakan LEFT JOIN lalu menyaring baris yang pasangannya kosong (b.id IS NULL).
-- Halaman: Manajemen kategori / audit katalog.
SELECT
    k.kode,
    k.nama
FROM kategori k
LEFT JOIN barang b ON b.kategori_id = k.id
WHERE b.id IS NULL;

-- L12. Pertanyaan: Tampilkan struk lengkap TRX-20261103-001 (kepala transaksi, pelanggan, dan rincian barang).
-- Penjelasan: Menggabungkan empat tabel (transaksi, pelanggan via LEFT JOIN agar transaksi tanpa pelanggan tetap terbaca, detail_transaksi, dan barang).
-- Halaman: Halaman detail transaksi (P16).
SELECT
    t.nomor,
    t.waktu,
    p.nama AS pelanggan,
    b.kode,
    b.nama AS barang,
    d.jumlah,
    d.harga,
    d.subtotal
FROM transaksi t
LEFT JOIN pelanggan p ON p.id = t.pelanggan_id
INNER JOIN detail_transaksi d ON d.transaksi_id = t.id
INNER JOIN barang b ON b.id = d.barang_id
WHERE t.nomor = 'TRX-20261103-001'
ORDER BY b.nama;

-- L13. Pertanyaan: Tampilkan 5 riwayat transaksi terbaru dengan nama pelanggan; pembeli tanpa data tampil sebagai "Umum".
-- Penjelasan: LEFT JOIN mempertahankan transaksi dengan pelanggan_id NULL, dan COALESCE mengganti nama NULL menjadi 'Umum' dengan urutan waktu terbaru.
-- Halaman: Halaman riwayat (P16).
SELECT
    t.nomor,
    t.waktu,
    COALESCE(p.nama, 'Umum') AS pelanggan,
    t.metode,
    t.total
FROM transaksi t
LEFT JOIN pelanggan p ON p.id = t.pelanggan_id
ORDER BY t.waktu DESC
LIMIT 5;

-- L14. Pertanyaan: Tampilkan 5 barang terlaris menurut jumlah unit terjual.
-- Penjelasan: Menggabungkan detail_transaksi dan barang, menjumlahkan unit terjual serta subtotal, lalu mengurutkan menurun dengan LIMIT 5.
-- Halaman: Dasbor / laporan produk terlaris.
SELECT
    b.kode,
    b.nama,
    SUM(d.jumlah) AS unit_terjual,
    SUM(d.subtotal) AS pendapatan
FROM detail_transaksi d
INNER JOIN barang b ON b.id = d.barang_id
GROUP BY b.id, b.kode, b.nama
ORDER BY unit_terjual DESC, b.nama
LIMIT 5;

-- L15. Pertanyaan: Tampilkan pendapatan kotor per kategori (sebelum diskon) dari rincian transaksi.
-- Penjelasan: Menghubungkan detail_transaksi -> barang -> kategori untuk menghitung total unit dan subtotal per kategori.
-- Halaman: Laporan kategori penjualan.
SELECT
    k.nama AS kategori,
    SUM(d.jumlah) AS unit,
    SUM(d.subtotal) AS pendapatan_kotor
FROM detail_transaksi d
INNER JOIN barang b ON b.id = d.barang_id
INNER JOIN kategori k ON k.id = b.kategori_id
GROUP BY k.id, k.nama
ORDER BY pendapatan_kotor DESC;

-- L16. Pertanyaan: Tampilkan pelanggan dengan pembelian terbanyak (jumlah transaksi dan total belanja), khusus yang total belanjanya minimal 100.000.
-- Penjelasan: INNER JOIN pelanggan dan transaksi, lalu menyaring total belanja kelompok dengan HAVING SUM(t.total) >= 100000.
-- Halaman: Laporan pelanggan loyal.
SELECT
    p.kode,
    p.nama,
    COUNT(t.id) AS transaksi,
    SUM(t.total) AS total_belanja
FROM pelanggan p
INNER JOIN transaksi t ON t.pelanggan_id = p.id
GROUP BY p.id, p.kode, p.nama
HAVING SUM(t.total) >= 100000
ORDER BY total_belanja DESC;

-- =====================================================================
-- D. Subquery (L17 - L20)
-- =====================================================================

-- L17. Pertanyaan: Tampilkan barang yang harganya di atas rata-rata harga semua barang.
-- Penjelasan: Subquery skalar (SELECT AVG(harga) FROM barang) menghasilkan satu nilai acuan untuk dibandingkan pada klausa WHERE.
-- Halaman: Analisis harga katalog.
SELECT kode, nama, harga
FROM barang
WHERE harga > (SELECT AVG(harga) FROM barang)
ORDER BY harga DESC;

-- L18. Pertanyaan: Tampilkan barang yang tidak terjual sama sekali sejak 8 November 2026.
-- Penjelasan: NOT EXISTS dengan subquery berkorelasi mengecek apakah ada transaksi sejak '2026-11-08' untuk barang baris luar (b.id).
-- Halaman: Keputusan promosi / cuci gudang.
SELECT b.kode, b.nama, b.stok
FROM barang b
WHERE NOT EXISTS (
    SELECT 1
    FROM detail_transaksi d
    INNER JOIN transaksi t ON t.id = d.transaksi_id
    WHERE d.barang_id = b.id
      AND t.waktu >= '2026-11-08'
);

-- L19. Pertanyaan: Tampilkan pelanggan yang belum pernah bertransaksi.
-- Penjelasan: NOT IN menyaring pelanggan_id yang ada di transaksi dengan syarat pelanggan_id IS NOT NULL agar tidak menghasilkan himpunan kosong akibat nilai NULL.
-- Halaman: Manajemen pelanggan / retensi.
SELECT kode, nama, tanggal_daftar
FROM pelanggan
WHERE id NOT IN (
    SELECT pelanggan_id
    FROM transaksi
    WHERE pelanggan_id IS NOT NULL
)
ORDER BY kode;

-- L20. Pertanyaan: Tampilkan transaksi dengan total terbesar untuk setiap metode pembayaran.
-- Penjelasan: Subquery berkorelasi mencari nilai MAX(t2.total) per metode (t2.metode = t.metode) untuk dicocokkan dengan total transaksi baris luar.
-- Halaman: Rekap transaksi puncak per metode bayar.
SELECT t.metode, t.nomor, t.total
FROM transaksi t
WHERE t.total = (
    SELECT MAX(t2.total)
    FROM transaksi t2
    WHERE t2.metode = t.metode
)
ORDER BY t.metode;

-- =====================================================================
-- E. Tantangan Proyek (L21 - L22)
-- =====================================================================

-- L21. Pertanyaan: Tampilkan penjualan per pelanggan per minggu menggunakan YEARWEEK(waktu, 1).
-- Penjelasan: YEARWEEK(t.waktu, 1) mengelompokkan transaksi per minggu (mode 1 = awal minggu Senin) dan LEFT JOIN + COALESCE menampilkan 'Umum' bila pelanggan_id NULL.
-- Halaman: Analisis tren mingguan pelanggan.
SELECT
    YEARWEEK(t.waktu, 1) AS minggu,
    COALESCE(p.nama, 'Umum') AS pelanggan,
    COUNT(t.id) AS jumlah_transaksi,
    SUM(t.total) AS total_belanja
FROM transaksi t
LEFT JOIN pelanggan p ON p.id = t.pelanggan_id
GROUP BY minggu, p.id, p.nama
ORDER BY minggu, total_belanja DESC;

-- L22. Pertanyaan: Tampilkan persentase kontribusi setiap kategori terhadap total pendapatan kotor.
-- Penjelasan: Membagi SUM(d.subtotal) tiap kategori dengan total seluruh detail_transaksi menggunakan subquery skalar.
-- Halaman: Laporan proporsi pendapatan kategori (P16).
SELECT
    k.nama AS kategori,
    SUM(d.subtotal) AS pendapatan_kotor,
    ROUND(
        SUM(d.subtotal) * 100 / (SELECT SUM(subtotal) FROM detail_transaksi),
        2
    ) AS persentase_kontribusi
FROM detail_transaksi d
INNER JOIN barang b ON b.id = d.barang_id
INNER JOIN kategori k ON k.id = b.kategori_id
GROUP BY k.id, k.nama
ORDER BY pendapatan_kotor DESC;