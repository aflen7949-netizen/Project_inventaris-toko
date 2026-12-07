import "server-only";
import { cacheTag, cacheLife } from "next/cache";
import { ambilSemuaBarang, ambilBarang } from "./repo-barang";

export const TAG_BARANG = "barang";

/**
 * Mengambil seluruh data barang dengan caching server Next.js.
 * @returns {Promise<Array<object>>} Daftar barang.
 */
export async function ambilBarangTercache() {
  "use cache";
  cacheTag(TAG_BARANG);
  cacheLife("minutes");
  return ambilSemuaBarang();
}

/**
 * Mengambil satu data barang berdasarkan id dengan caching server Next.js.
 * @param {string|number} id - ID barang.
 * @returns {Promise<object|null>} Data barang atau null jika tidak ditemukan.
 */
export async function ambilBarangTercacheById(id) {
  "use cache";
  cacheTag(TAG_BARANG);
  cacheLife("minutes");
  return ambilBarang(id);
}