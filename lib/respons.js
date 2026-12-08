// lib/respons.js
// Bantuan membuat respons JSON yang seragam untuk Route Handler.
import { terjemahkanGalatDb } from "./galat-db.js";

/**
 * Buat respons JSON galat berbentuk { pesan, galat? }.
 * @param {number} status Kode status HTTP (400, 404, 409, dll.)
 * @param {string} pesan Pesan galat untuk pengguna
 * @param {Record<string, string>} [galat] Galat per kolom
 * @returns {Response} Respons JSON
 */
export function gagal(status, pesan, galat) {
  return Response.json(galat ? { pesan, galat } : { pesan }, { status });
}

/**
 * Pastikan permintaan berasal dari admin yang sudah masuk.
 * @param {() => Promise<object | null>} ambilSesi Fungsi pembaca sesi
 * @returns {Promise<Response | null>} Respons 401 bila belum masuk atau null bila sah
 */
export async function wajibAdmin(ambilSesi) {
  return (await ambilSesi()) ? null : gagal(401, "Harus masuk sebagai admin.");
}

/**
 * Baca body JSON dari request dan kembalikan null bila bukan JSON sah.
 * @param {Request} request Request masuk
 * @returns {Promise<any | null>} Isi body atau null
 */
export async function bacaJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/**
 * Terjemahkan galat constraint database menjadi respons HTTP; lempar ulang galat lain.
 * @param {unknown} err Galat dari repository
 * @returns {Response} Respons JSON 400 atau 409
 */
export function gagalDariDb(err) {
  const g = terjemahkanGalatDb(err);
  if (g?.jenis === "duplikat") {
    return gagal(409, "Kode sudah dipakai barang lain.", { kode: "Kode sudah dipakai barang lain." });
  }
  if (g?.jenis === "rujukan-hilang") {
    return gagal(400, "Kategori tidak ada.", { kategori_id: "Kategori tidak ada." });
  }
  if (g?.jenis === "dipakai") {
    return gagal(409, "Data masih dipakai data lain (sudah pernah terjual).");
  }
  if (g?.jenis === "aturan") {
    return gagal(400, "Data melanggar aturan database (misalnya stok negatif).");
  }
  throw err;
}