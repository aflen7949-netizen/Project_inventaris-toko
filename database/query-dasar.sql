USE inventaris_toko;

-- Q1. Tampilkan kode, nama, dan harga semua barang.
SELECT kode, nama, harga FROM barang;

-- Q2. Tampilkan barang yang stoknya habis.
SELECT kode, nama, stok FROM barang WHERE stok = 0;

-- Q3. Tampilkan barang dengan stok kurang dari 10, termasuk yang habis, urut dari stok paling sedikit.
SELECT kode, nama, stok FROM barang WHERE stok < 10 ORDER BY stok ASC, nama ASC;

-- Q4. Tampilkan barang kategori Minuman (kategori_id 3) yang harganya di atas 3.000.
SELECT kode, nama, harga FROM barang WHERE kategori_id = 3 AND harga > 3000;

-- Q5. Tampilkan nama dan nilai persediaan (harga * stok) setiap barang, dari yang terbesar.
SELECT nama, harga * stok AS nilai_persediaan FROM barang ORDER BY nilai_persediaan DESC, nama;

-- Q6. Tampilkan pelanggan yang belum punya email.
SELECT kode, nama, telepon FROM pelanggan WHERE email IS NULL;

-- Q7. Tampilkan satuan barang yang dipakai, tanpa duplikat.
SELECT DISTINCT satuan FROM barang ORDER BY satuan;

-- Q8. Tampilkan tiga barang termahal.
SELECT kode, nama, harga FROM barang ORDER BY harga DESC LIMIT 3;

-- Q9. Tampilkan pelanggan yang mendaftar sejak 1 Juli 2026.
SELECT kode, nama, tanggal_daftar FROM pelanggan WHERE tanggal_daftar >= '2026-07-01' ORDER BY tanggal_daftar;

-- Q10. Tampilkan transaksi yang mendapat diskon, dengan nomor, total, dan persen diskonnya.
SELECT nomor, subtotal, persen_diskon, total FROM transaksi WHERE persen_diskon > 0 ORDER BY total DESC;

-- Q11. Tampilkan transaksi pelanggan umum (tanpa data pelanggan).
SELECT nomor, waktu, total FROM transaksi WHERE pelanggan_id IS NULL;

-- Q12. Tampilkan rincian struk TRX-20261103-001 (transaksi id 3): barang_id, jumlah, harga, subtotal.
SELECT barang_id, jumlah, harga, subtotal FROM detail_transaksi WHERE transaksi_id = 3;