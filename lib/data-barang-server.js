// lib/data-barang-server.js
// Data barang dan kategori untuk Server Component, disimpan di cache Next.js.
import { cacheLife, cacheTag } from "next/cache";
import { ambilSemuaBarang, ambilBarang } from "./repo-barang.js";
import { ambilSemuaKategori } from "./repo-kategori.js";

export const TAG_BARANG = "barang";
export const TAG_KATEGORI = "kategori";

/**
 * Daftar barang yang di-cache untuk Beranda, Katalog, dan halaman admin.
 * @returns {Promise<import("./data-barang.js").Barang[]>} Daftar barang
 */
export async function ambilBarangTercache() {
  "use cache";
  cacheTag(TAG_BARANG);
  cacheLife("hours");
  return ambilSemuaBarang();
}

/**
 * Satu barang yang di-cache menurut id.
 * @param {string} id Id barang dari URL
 * @returns {Promise<import("./data-barang.js").Barang | null>} Barang atau null
 */
export async function ambilBarangTercacheById(id) {
  "use cache";
  cacheTag(TAG_BARANG);
  cacheLife("hours");
  return ambilBarang(id);
}

/**
 * Daftar kategori yang di-cache untuk pilihan di form dan filter katalog.
 * @returns {Promise<import("./repo-kategori.js").Kategori[]>} Daftar kategori
 */
export async function ambilKategoriTercache() {
  "use cache";
  cacheTag(TAG_KATEGORI);
  cacheLife("hours");
  return ambilSemuaKategori();
}