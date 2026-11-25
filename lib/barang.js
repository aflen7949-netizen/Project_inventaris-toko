export function statusStok(stok) {
  const jumlah = Number(stok);
  if (jumlah <= 0) return "habis";
  if (jumlah <= 5) return "menipis";
  return "aman";
}

export function ringkasanStok(daftar = []) {
  const jumlahJenis = daftar.length;
  const nilaiPersediaan = daftar.reduce(
    (total, b) => total + Number(b.harga) * Number(b.stok),
    0
  );
  const menipis = daftar.filter(
    (b) => Number(b.stok) > 0 && Number(b.stok) <= 5
  ).length;
  const habis = daftar.filter((b) => Number(b.stok) === 0).length;

  return {
    jumlahJenis,
    nilaiPersediaan,
    menipis,
    habis,
  };
}

export const rapikanBarang = (data) => ({
  kode: data.kode.trim(),
  nama: data.nama.trim(),
  kategori: data.kategori,
  harga: Number(data.harga),
  stok: Number(data.stok),
  satuan: data.satuan.trim(),
});

export function tambahBarang(daftar, data) {
  const idBaru =
    daftar.length === 0 ? 1 : Math.max(...daftar.map((b) => b.id)) + 1;
  return [...daftar, { id: idBaru, ...rapikanBarang(data) }];
}

export const ubahBarang = (daftar, id, data) =>
  daftar.map((b) => (b.id === id ? { ...b, ...rapikanBarang(data) } : b));

export const hapusBarang = (daftar, id) =>
  daftar.filter((b) => b.id !== id);