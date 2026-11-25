/** Menghitung ringkasan stok untuk 4 kartu statistik. */
export function ringkasanStok(daftar = []) {
  const jumlahJenis = daftar.length;
  const nilaiPersediaan = daftar.reduce(
    (total, b) => total + Number(b.harga) * Number(b.stok),
    0
  );
  const menipis = daftar.filter((b) => Number(b.stok) > 0 && Number(b.stok) <= 5).length;
  const habis = daftar.filter((b) => Number(b.stok) === 0).length;

  return {
    jumlahJenis,
    nilaiPersediaan,
    menipis,
    habis,
  };
}

/** Ubah data form (string) menjadi objek barang dengan tipe yang benar. */
export const rapikanBarang = (data) => ({
  kode: data.kode.trim(),
  nama: data.nama.trim(),
  kategori: data.kategori,
  harga: Number(data.harga),
  stok: Number(data.stok),
  satuan: data.satuan.trim(),
});

/** Tambah barang baru dengan id berikutnya. Mengembalikan array baru. */
export function tambahBarang(daftar, data) {
  const idBaru =
    daftar.length === 0 ? 1 : Math.max(...daftar.map((b) => b.id)) + 1;
  return [...daftar, { id: idBaru, ...rapikanBarang(data) }];
}

/** Ganti data barang dengan id tertentu. Mengembalikan array baru. */
export const ubahBarang = (daftar, id, data) =>
  daftar.map((b) => (b.id === id ? { ...b, ...rapikanBarang(data) } : b));

/** Hapus barang dengan id tertentu. Mengembalikan array baru. */
export const hapusBarang = (daftar, id) =>
  daftar.filter((b) => b.id !== id);