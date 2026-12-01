// lib/respons.js
// Bantuan membuat respons JSON yang seragam untuk Route Handler.

/**
 * Respons galat berbentuk { pesan, galat? }.
 * @param {number} status Kode status HTTP (400, 404, 409, ...)
 * @param {string} pesan Pesan yang bisa ditampilkan ke pengguna
 * @param {Record<string, string>} [galat] Galat per kolom (dari validasi)
 * @returns {Response} Respons JSON
 */
export function gagal(status, pesan, galat) {
  return Response.json(galat ? { pesan, galat } : { pesan }, { status });
}

/**
 * Baca body JSON dari request. Mengembalikan null bila body bukan JSON yang sah.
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