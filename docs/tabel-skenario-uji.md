Proyek: inventaris-toko
Penguji: [Aflentino]
Tanggal: 28 November 2026
Alat: Vitest, React Testing Library, jsdom
Perintah: `npm run test:run` dan `npm run coverage`

Jenis: N = normal, B = nilai batas, S = masukan salah/tidak valid, R = regresi (bug yang pernah ada).

| ID | Fungsi / komponen | Skenario | Jenis | Masukan | Hasil yang diharapkan | Hasil aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| UJ-01 | keranjangReducer | Tambah barang baru | N | tambah Sabun Cuci Piring | 1 baris, jumlah 1 | 1 baris, jumlah 1 | Lolos |
| UJ-02 | keranjangReducer | Tambah barang yang sama | N | tambah Sabun 2x | 1 baris, jumlah 2 | 1 baris, jumlah 2 | Lolos |
| UJ-03 | keranjangReducer | Barang stok habis | B | tambah Pensil 2B (stok 0) | keranjang tetap kosong | keranjang tetap kosong | Lolos |
| UJ-04 | keranjangReducer | Melebihi stok | B | tambah Pasta Gigi 5x (stok 3) | jumlah 3 | jumlah 3 | Lolos |
| UJ-05 | keranjangReducer | Jumlah tidak valid | S | ubahJumlah `0`, `-3`, `""`, `"abc"` | baris dihapus | baris dihapus | Lolos |
| UJ-06 | keranjangReducer | Aksi tidak dikenal | S | type `"aneh"` | Error "Aksi tidak dikenal: aneh" | Error sesuai | Lolos |
| UJ-07 | keranjangReducer | State lama tidak berubah | N | tambah pada state lama | state lama sama persis | sama persis | Lolos |
| UJ-08 | persenDiskon | Tepat di bawah ambang | B | `49999` | `0%` | `0%` | Lolos |
| UJ-09 | persenDiskon | Tepat di ambang 5% | B | `50000` | `5%` | `5%` | Lolos |
| UJ-10 | persenDiskon | Tepat di ambang 10% | B | `100000` | `10%` | `10%` | Lolos |
| UJ-11 | persenDiskon | Tepat di ambang 15% | B | `200000` | `15%` | `15%` | Lolos |
| UJ-12 | hitungRingkasan | Keranjang kosong | B | `[]` | semua 0 | semua 0 | Lolos |
| UJ-13 | hitungRingkasan | Belanja diskon 15% | N | 14 sabun + 2 air | subtotal 218.000, diskon 32.700, total 185.300 | sama | Lolos |
| UJ-14 | hitungRingkasan | Pembulatan diskon | B | harga 99.999 x 1 | diskon 5.000 | 5.000 | Lolos |
| UJ-15 | skemaBarang | Data valid | N | ATK-004, Penggaris, "7000", "10" | sukses; harga 7000 & stok 10 angka | sesuai | Lolos |
| UJ-16 | skemaBarang | Kode salah format | S | `"atk-004"` | "Format kode: ..." | sesuai | Lolos |
| UJ-17 | skemaBarang | Harga desimal | S | `"7500.5"` | "Harga harus bilangan bulat." | sesuai | Lolos |
| UJ-18 | skemaBarang | Stok 0 | B | `"0"` | diterima | diterima | Lolos |
| UJ-19 | buatSkemaPembayaran | Uang kurang Rp 1 | B | total 58.500, bayar `"58499"` | "Uang yang dibayar kurang dari total." | sesuai | Lolos |
| UJ-20 | buatSkemaPembayaran | Uang pas | B | bayar `"58500"` | diterima | diterima | Lolos |
| UJ-21 | terapkanKueri | Pencarian huruf besar | N | kata `"SABUN"` | 2 barang | 2 | Lolos |
| UJ-22 | terapkanKueri | Halaman di luar batas | B | halaman `0` / `9` | dikoreksi ke `1` / `3` | `1` / `3` | Lolos |
| UJ-23 | terapkanKueri | Tidak ada yang cocok | B | kata `"zzz"` | total 0, 1 halaman | sesuai | Lolos |
| UJ-24 | statusStok | Batas menipis | B | stok `9` / `10` | `"menipis"` / `"tersedia"` | sesuai | Lolos |
| UJ-25 | validasiBarang | Kode ganda saat edit | B | edit id 1 dengan kode `ATK-001` | tidak ada galat kode | tidak ada | Lolos |
| UJ-26 | binarySearch | Array kosong | B | `[]`, `1` | indeks `-1`, langkah `0` | sesuai | Lolos |
| UJ-27 | bubbleSort | Data sudah terurut | B | `[1..5]` | 4 perbandingan (berhenti awal) | 4 | Lolos |
| UJ-28 | FormPembayaran | Uang kurang | S | ketik `50000`, klik Bayar | pesan galat, aria-invalid, onBayar tidak dipanggil | sesuai | Lolos |
| UJ-29 | FormPembayaran | Pembayaran valid | N | `" Budi "`, `60000` | kembalian Rp 1.500; data `{ pelanggan: "Budi", bayar: 60000 }` | sesuai | Lolos |
| UJ-30 | Paginasi | Navigasi | N | klik `"3"` lalu `"Sebelumnya"` di hal 2 | `onPindah(3)`, `onPindah(1)` | sesuai | Lolos |
| UJ-31 | useDebounce | Ketik cepat | N | `"s"` -> `"sa"` -> `"sab"` | nilai baru setelah 300 ms | sesuai | Lolos |
| UJ-32 | useLocalStorage | JSON rusak | S | `"{bukan json"` | kembali ke nilai awal | sesuai | Lolos |
| UJ-33 | Keranjang (kasir) | Kolom jumlah dikosongkan | R | Backspace pada jumlah 1, lalu ketik 4 | baris tetap ada; total Rp 57.000 | sesuai | Lolos |

## Bug yang Ditemukan dan Diperbaiki

| No | Lokasi | Gejala | Ditemukan oleh | Penyebab | Test pengaman | Perbaikan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `components/kasir/Keranjang.js` | Menghapus angka di kolom jumlah langsung menghapus baris barang | Test komponen (`user.clear`) | Nilai `""` dikirim ke reducer sebagai jumlah `0` | Test Komponen UJ-33 | `InputJumlah`: nilai kosong disimpan sementara di state lokal, tidak dikirim ke reducer |
| 2 | `lib/kueri.js` | Urutan `harga-naik` dan `stok-naik` belum teruji | Laporan coverage | Cabang pengurutan belum pernah diuji | `kueri.test.js` | Tambah test untuk `harga-naik`, `stok-naik`, dan fallback urutan |
| 3 | `latihan/berbug.js` | 7 test gagal pada pengujian awal `berbug.test.js` | `npx vitest run latihan` | `reduce` tanpa nilai awal, `>` alih-alih `>=`, pembagian `0/0`, case-sensitive, `Math.floor` | `latihan/berbug.test.js` | Perbaiki ke 5 fungsi sesuai spesifikasi |0