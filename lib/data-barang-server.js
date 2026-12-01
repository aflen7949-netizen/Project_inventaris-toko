// lib/data-barang-server.js
// Data barang untuk Server Component, disimpan di cache Next.js.
import { cacheLife, cacheTag } from "next/cache";
import { ambilSemuaBarang } from "./repo-barang.js";

/** Tag cache untuk semua data barang. Route Handler memanggil revalidateTag(TAG_BARANG, ...) setelah mengubah data. */
export const TAG_BARANG = "barang";

/**
 * Daftar barang yang di-cache. Dipakai Beranda dan Detail Barang.
 * @returns {Promise<import("./data-barang.js").Barang[]>} Daftar barang
 */
export async function ambilBarangTercache() {
  "use cache";
  cacheTag(TAG_BARANG);
  cacheLife("hours");
  return ambilSemuaBarang();
}