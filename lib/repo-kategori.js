// lib/repo-kategori.js
// Akses data kategori di MySQL (Pertemuan 15). HANYA untuk kode server.
import { pool } from "./db.js";

/**
 * @typedef {object} Kategori
 * @property {number} id
 * @property {string} kode
 * @property {string} nama
 * @property {string | null} keterangan
 * @property {number} jumlah_barang
 * @property {number} sisa_stok
 * @property {number} total_harga
 */

function formatBarisKategori(row) {
  if (!row) return null;
  return {
    ...row,
    jumlah_barang: Number(row.jumlah_barang) || 0,
    sisa_stok: Number(row.sisa_stok) || 0,
    total_harga: Number(row.total_harga) || 0,
  };
}

/**
 * Semua kategori beserta jumlah barang, sisa stok, dan total harga persediaannya.
 * (LEFT JOIN agar kategori kosong tetap bernilai 0).
 * @returns {Promise<Kategori[]>} Daftar kategori urut nama
 */
export async function ambilSemuaKategori() {
  const [baris] = await pool.query(
    `SELECT
       k.id,
       k.kode,
       k.nama,
       k.keterangan,
       COUNT(b.id) AS jumlah_barang,
       COALESCE(SUM(b.stok), 0) AS sisa_stok,
       COALESCE(SUM(b.harga * b.stok), 0) AS total_harga
     FROM kategori k
     LEFT JOIN barang b ON b.kategori_id = k.id
     GROUP BY k.id, k.kode, k.nama, k.keterangan
     ORDER BY k.nama`,
  );
  return baris.map(formatBarisKategori);
}

/**
 * Satu kategori menurut id beserta jumlah barang, sisa stok, dan total harganya.
 * @param {unknown} id Id kategori
 * @returns {Promise<Kategori | null>} Kategori atau null bila tidak ada
 */
export async function ambilKategori(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) return null;
  const [baris] = await pool.execute(
    `SELECT
       k.id,
       k.kode,
       k.nama,
       k.keterangan,
       COUNT(b.id) AS jumlah_barang,
       COALESCE(SUM(b.stok), 0) AS sisa_stok,
       COALESCE(SUM(b.harga * b.stok), 0) AS total_harga
     FROM kategori k
     LEFT JOIN barang b ON b.kategori_id = k.id
     WHERE k.id = ?
     GROUP BY k.id, k.kode, k.nama, k.keterangan`,
    [n],
  );
  return formatBarisKategori(baris[0] ?? null);
}

/**
 * Simpan kategori baru ke database.
 * @param {{kode: string, nama: string, keterangan: string}} data Data tervalidasi
 * @returns {Promise<Kategori>} Kategori yang baru disimpan
 */
export async function simpanKategoriBaru(data) {
  const [hasil] = await pool.execute(
    `INSERT INTO kategori (kode, nama, keterangan) VALUES (?, ?, ?)`,
    [data.kode, data.nama, data.keterangan || null],
  );
  return ambilKategori(hasil.insertId);
}

/**
 * Ubah data kategori menurut id.
 * @param {unknown} id Id kategori
 * @param {{kode: string, nama: string, keterangan: string}} data Data tervalidasi
 * @returns {Promise<Kategori | null>} Kategori setelah diubah atau null bila id tidak ada
 */
export async function perbaruiKategori(id, data) {
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) return null;
  const [hasil] = await pool.execute(
    `UPDATE kategori SET kode = ?, nama = ?, keterangan = ? WHERE id = ?`,
    [data.kode, data.nama, data.keterangan || null, n],
  );
  return hasil.affectedRows === 0 ? null : ambilKategori(n);
}

/**
 * Hapus kategori menurut id.
 * @param {unknown} id Id kategori
 * @returns {Promise<boolean>} true bila ada baris yang terhapus
 */
export async function hapusKategoriById(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) return false;
  const [hasil] = await pool.execute(`DELETE FROM kategori WHERE id = ?`, [n]);
  return hasil.affectedRows > 0;
}