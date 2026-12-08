// lib/skema.js
import { z } from "zod";

export const skemaBarang = z.object({
  kode: z
    .string()
    .trim()
    .min(1, "Kode wajib diisi.")
    .regex(/^[A-Z]{3}-\d{3}$/, "Format kode: 3 huruf besar, tanda hubung, 3 angka. Contoh ATK-004."),
  nama: z.string().trim().min(1, "Nama wajib diisi.").min(3, "Nama minimal 3 karakter."),
  kategori_id: z.coerce
    .number({ error: "Pilih kategori." })
    .int("Pilih kategori.")
    .positive("Pilih kategori."),
  harga: z.coerce
    .number({ error: "Harga wajib diisi." })
    .int("Harga harus bilangan bulat.")
    .positive("Harga harus lebih dari 0."),
  stok: z.coerce
    .number({ error: "Stok wajib diisi." })
    .int("Stok harus bilangan bulat.")
    .min(0, "Stok tidak boleh negatif."),
  satuan: z.string().trim().min(1, "Satuan wajib diisi."),
});

export const skemaKategori = z.object({
  kode: z
    .string()
    .trim()
    .min(1, "Kode wajib diisi.")
    .regex(/^[A-Z]{3}$/, "Kode: 3 huruf besar, contoh BMB."),
  nama: z.string().trim().min(3, "Nama minimal 3 karakter.").max(50, "Nama maksimal 50 karakter."),
  keterangan: z.string().trim().max(200, "Keterangan maksimal 200 karakter."),
});

export const skemaMasuk = z.object({
  nama: z.string().trim().min(1, "Nama pengguna wajib diisi."),
  sandi: z.string().min(1, "Kata sandi wajib diisi."),
});

export const METODE_BAYAR = ["tunai", "qris"];

/**
 * Buat skema validasi pembayaran kasir berdasarkan total belanja.
 * @param {number} total Total belanja yang harus dibayar
 * @returns {import("zod").ZodType} Skema Zod pembayaran
 */
export function buatSkemaPembayaran(total) {
  return z.object({
    pelanggan: z.string().trim().max(50, "Nama pelanggan maksimal 50 karakter."),
    metode: z.enum(METODE_BAYAR, { error: "Pilih metode pembayaran." }),
    bayar: z.coerce
      .number({ error: "Isi jumlah uang." })
      .int("Jumlah uang harus bilangan bulat.")
      .min(0, "Jumlah uang tidak boleh negatif."),
  }).refine((d) => d.metode !== "tunai" || d.bayar >= total, {
    message: "Uang yang dibayar kurang dari total.",
    path: ["bayar"],
  });
}

/**
 * Ubah hasil safeParse Zod menjadi objek { namakolom: pesan }.
 * @param {{success: boolean, error?: {issues: Array<{path: Array<string|number>, message: string}>}}} hasil Hasil safeParse
 * @returns {Record<string, string>} Objek galat per kolom
 */
export function galatPerKolom(hasil) {
  if (hasil.success) return {};
  const galat = {};
  for (const issue of hasil.error.issues) {
    const kolom = issue.path[0];
    if (kolom && !galat[kolom]) galat[kolom] = issue.message;
  }
  return galat;
}

export const galatPerkolom = galatPerKolom;