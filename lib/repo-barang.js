import "server-only";
import { pool } from "./db";
import { idSah } from "./kueri";

const KOLOM =
  "b.id, b.kode, b.nama, k.nama AS kategori, b.harga, b.stok, b.satuan";
const SUMBER = "barang b JOIN kategori k ON k.id = b.kategori_id";

/**
 * Mengambil seluruh daftar barang beserta nama kategorinya.
 * @returns {Promise<Array<object>>} Daftar barang terurut berdasarkan id.
 */
export async function ambilSemuaBarang() {
  const [baris] = await pool.query(
    `SELECT ${KOLOM} FROM ${SUMBER} ORDER BY b.id`
  );
  return baris;
}

/**
 * Mengambil satu barang berdasarkan id jika id valid.
 * @param {string|number} id - ID barang.
 * @returns {Promise<object|null>} Data barang atau null jika tidak ditemukan.
 */
export async function ambilBarang(id) {
  const n = idSah(id);
  if (n === null) return null;
  const [baris] = await pool.execute(
    `SELECT ${KOLOM} FROM ${SUMBER} WHERE b.id = ?`,
    [n]
  );
  return baris[0] ?? null;
}

/**
 * Mencari id kategori berdasarkan nama kategori.
 * @param {string} namaKategori - Nama kategori barang.
 * @returns {Promise<number|null>} ID kategori atau null jika tidak ada.
 */
export async function cariIdKategori(namaKategori) {
  const [baris] = await pool.execute(
    `SELECT id FROM kategori WHERE nama = ?`,
    [namaKategori]
  );
  return baris[0]?.id ?? null;
}

/**
 * Memeriksa apakah kode barang sudah dipakai barang lain.
 * @param {string} kode - Kode barang.
 * @param {number|null} [kecualiId=null] - ID barang yang dikecualikan saat edit.
 * @returns {Promise<boolean>} True jika kode sudah dipakai.
 */
export async function kodeDipakai(kode, kecualiId = null) {
  const [baris] = await pool.execute(
    `SELECT id FROM barang WHERE kode = ? AND id <> ?`,
    [kode, kecualiId ?? 0]
  );
  return baris.length > 0;
}

/**
 * Menyimpan barang baru ke database dan mengembalikan data lengkapnya.
 * @param {object} data - Data barang baru.
 * @returns {Promise<object>} Data barang yang tersimpan.
 */
export async function simpanBarangBaru(data) {
  const kategoriId = await cariIdKategori(data.kategori);
  if (kategoriId === null) {
    throw new Error(`Kategori "${data.kategori}" tidak ada di database.`);
  }
  const [hasil] = await pool.execute(
    `INSERT INTO barang (kode, nama, kategori_id, harga, stok, satuan) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.kode,
      data.nama,
      kategoriId,
      Number(data.harga),
      Number(data.stok),
      data.satuan,
    ]
  );
  return ambilBarang(hasil.insertId);
}

/**
 * Memperbarui data barang berdasarkan id.
 * @param {number|string} id - ID barang yang diperbarui.
 * @param {object} data - Data barang baru.
 * @returns {Promise<object|null>} Data barang terbaru atau null jika tidak ditemukan.
 */
export async function perbaruiBarang(id, data) {
  const n = idSah(id);
  if (n === null) return null;
  const kategoriId = await cariIdKategori(data.kategori);
  if (kategoriId === null) {
    throw new Error(`Kategori "${data.kategori}" tidak ada di database.`);
  }
  const [hasil] = await pool.execute(
    `UPDATE barang SET kode = ?, nama = ?, kategori_id = ?, harga = ?, stok = ?, satuan = ? WHERE id = ?`,
    [
      data.kode,
      data.nama,
      kategoriId,
      Number(data.harga),
      Number(data.stok),
      data.satuan,
      n,
    ]
  );
  if (hasil.affectedRows === 0) return null;
  return ambilBarang(n);
}

/**
 * Menghapus barang berdasarkan id.
 * @param {number|string} id - ID barang yang dihapus.
 * @returns {Promise<boolean>} True jika berhasil terhapus.
 */
export async function hapusBarangById(id) {
  const n = idSah(id);
  if (n === null) return false;
  const [hasil] = await pool.execute(`DELETE FROM barang WHERE id = ?`, [n]);
  return hasil.affectedRows > 0;
}

/**
 * Mengurangi stok beberapa barang tanpa membuat stok bernilai negatif.
 * @param {Array<{ id: number, jumlah: number }>} daftarItem - Daftar item dan jumlah pengurangan.
 * @returns {Promise<void>}
 */
export async function kurangiStokBarang(daftarItem) {
  for (const { id, jumlah } of daftarItem) {
    await pool.execute(
      `UPDATE barang SET stok = stok - ? WHERE id = ? AND stok >= ?`,
      [jumlah, id, jumlah]
    );
  }
}