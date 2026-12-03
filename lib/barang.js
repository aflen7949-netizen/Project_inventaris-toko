// lib/barang.js — fungsi murni untuk data barang
import { BATAS_MENIPIS } from "./data-barang.js";

/**
 * Tentukan status stok sebuah barang.
 * @param {number} stok - Jumlah persediaan
 * @param {number} [batas=BATAS_MENIPIS] - Di bawah angka ini stok dianggap menipis
 * @returns {"habis" | "menipis" | "tersedia"} Status stok
 */
export function statusStok(stok, batas = BATAS_MENIPIS) {
  if (stok === 0) return "habis";
  if (stok < batas) return "menipis";
  return "tersedia";
}

/**
 * Kelompokkan barang per kategori.
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar barang
 * @returns {Record<string, import("./data-barang.js").Barang[]>} Objek kelompok per kategori
 */
export function kelompokkanPerKategori(daftar) {
  return daftar.reduce((hasil, b) => {
    hasil[b.kategori] = [...(hasil[b.kategori] ?? []), b];
    return hasil;
  }, {});
}

/**
 * Hitung ringkasan untuk kartu statistik.
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar barang
 * @returns {{jumlahJenis: number, totalUnit: number, nilaiPersediaan: number, habis: number, menipis: number}} Statistik persediaan
 */
export function ringkasanStok(daftar) {
  return {
    jumlahJenis: daftar.length,
    totalUnit: daftar.reduce((t, b) => t + b.stok, 0),
    nilaiPersediaan: daftar.reduce((t, b) => t + b.harga * b.stok, 0),
    habis: daftar.filter((b) => statusStok(b.stok) === "habis").length,
    menipis: daftar.filter((b) => statusStok(b.stok) === "menipis").length,
  };
}

/**
 * Ubah data form atau payload menjadi objek barang dengan tipe yang benar.
 * @param {{kode?: string, nama?: string, kategori?: string, harga?: string | number, stok?: string | number, satuan?: string}} data - Isian form atau payload
 * @returns {Omit<import("./data-barang.js").Barang, "id">} Barang tanpa id
 */
export function rapikanBarang(data) {
  return {
    kode: typeof data.kode === "string" ? data.kode.trim() : "",
    nama: typeof data.nama === "string" ? data.nama.trim() : "",
    kategori: data.kategori ?? "",
    harga: Number(data.harga ?? 0),
    stok: Number(data.stok ?? 0),
    satuan: typeof data.satuan === "string" ? data.satuan.trim() : "",
  };
}

/**
 * Tambah barang baru dengan id berikutnya (id terbesar + 1).
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar lama (tidak diubah)
 * @param {{kode: string, nama: string, kategori: string, harga: string | number, stok: string | number, satuan: string}} data - Isian form
 * @returns {import("./data-barang.js").Barang[]} Array baru
 */
export function tambahBarang(daftar, data) {
  const idBaru = daftar.length === 0 ? 1 : Math.max(...daftar.map((b) => b.id)) + 1;
  return [...daftar, { id: idBaru, ...rapikanBarang(data) }];
}

/**
 * Ganti data barang dengan id tertentu (mendukung pembaruan parsial).
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar lama (tidak diubah)
 * @param {number} id - Id barang yang diedit
 * @param {{kode?: string, nama?: string, kategori?: string, harga?: string | number, stok?: string | number, satuan?: string}} data - Isian form atau payload perubahan
 * @returns {import("./data-barang.js").Barang[]} Array baru
 */
export function ubahBarang(daftar, id, data) {
  return daftar.map((b) => {
    if (b.id !== id) return b;
    const dirapikan = rapikanBarang(data);
    return {
      ...b,
      kode: data.kode !== undefined ? dirapikan.kode : b.kode,
      nama: data.nama !== undefined ? dirapikan.nama : b.nama,
      kategori: data.kategori !== undefined ? dirapikan.kategori : b.kategori,
      harga: data.harga !== undefined ? dirapikan.harga : b.harga,
      stok: data.stok !== undefined ? dirapikan.stok : b.stok,
      satuan: data.satuan !== undefined ? dirapikan.satuan : b.satuan,
    };
  });
}

/**
 * Hapus barang dengan id tertentu.
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar lama (tidak diubah)
 * @param {number} id - Id barang yang dihapus
 * @returns {import("./data-barang.js").Barang[]} Array baru
 */
export function hapusBarang(daftar, id) {
  return daftar.filter((b) => b.id !== id);
}

/**
 * Cari satu barang berdasarkan id. Id dari URL berupa teks, jadi diubah ke angka dulu.
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar barang
 * @param {string | number} id - Id dari URL, misalnya "12"
 * @returns {import("./data-barang.js").Barang | undefined} Barang jika ditemukan, atau undefined jika tidak ada / id tidak valid
 */
export function cariBarang(daftar, id) {
  const angka = Number(id);
  if (!Number.isInteger(angka)) return undefined;
  return daftar.find((b) => b.id === angka);
}

/**
 * Barang lain di kategori yang sama, diurutkan menurut nama.
 * @param {import("./data-barang.js").Barang[]} daftar - Daftar barang
 * @param {import("./data-barang.js").Barang} barang - Barang acuan (tidak ikut dalam hasil)
 * @returns {import("./data-barang.js").Barang[]} Array baru
 */
export function barangSekategori(daftar, barang) {
  return daftar
    .filter((b) => b.kategori === barang.kategori && b.id !== barang.id)
    .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
}

/**
 * Ubah id dari parameter URL menjadi bilangan bulat positif, atau null jika tidak valid.
 * @param {string | number | undefined} nilai - Nilai mentah id
 * @returns {number | null} Id integer positif atau null
 */
export function parseId(nilai) {
  if (typeof nilai === "string" && nilai.trim() === "") return null;
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka <= 0) return null;
  return angka;
}