import { revalidateTag } from "next/cache";
import { ambilSemuaBarang, simpanSemuaBarang } from "@/lib/repo-barang";
import { TAG_BARANG } from "@/lib/data-barang-server";
import { parseId, ubahBarang, hapusBarang } from "@/lib/barang";
import { skemaBarang, galatPerKolom } from "@/lib/skema";
import { gagal, bacaJson } from "@/lib/respons";

const tidakDidukung = () => gagal(405, "Metode tidak diizinkan.");
export const PATCH = tidakDidukung;
export const POST = tidakDidukung;

// GET /api/barang/:id -> 200 barang | 404
export async function GET(_request, konteks) {
  const id = parseId((await konteks.params).id);
  if (!id) return gagal(404, "Barang tidak ditemukan.");

  const daftar = await ambilSemuaBarang();
  const barang = daftar.find((b) => b.id === id);
  if (!barang) return gagal(404, "Barang tidak ditemukan.");

  return Response.json(barang);
}

// PUT /api/barang/:id body: { kode, nama, kategori, harga, stok, satuan } -> 200 | 400 | 404 | 409
export async function PUT(request, konteks) {
  const id = parseId((await konteks.params).id);
  if (!id) return gagal(404, "Barang tidak ditemukan.");

  const daftar = await ambilSemuaBarang();
  if (!daftar.some((b) => b.id === id)) {
    return gagal(404, "Barang tidak ditemukan.");
  }

  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");

  const hasil = skemaBarang.safeParse(isian);
  if (!hasil.success) {
    return gagal(400, "Data barang tidak valid.", galatPerKolom(hasil));
  }

  if (daftar.some((b) => b.kode === hasil.data.kode && b.id !== id)) {
    return gagal(409, `Kode ${hasil.data.kode} sudah dipakai barang lain.`, {
      kode: "Kode sudah dipakai barang lain.",
    });
  }

  const baru = ubahBarang(daftar, id, hasil.data);
  await simpanSemuaBarang(baru);
  revalidateTag(TAG_BARANG, { expire: 0 });

  return Response.json(baru.find((b) => b.id === id));
}

// DELETE /api/barang/:id -> 204 tanpa isi | 404
export async function DELETE(_request, konteks) {
  const id = parseId((await konteks.params).id);
  if (!id) return gagal(404, "Barang tidak ditemukan.");

  const daftar = await ambilSemuaBarang();
  if (!daftar.some((b) => b.id === id)) {
    return gagal(404, "Barang tidak ditemukan.");
  }

  const baru = hapusBarang(daftar, id);
  await simpanSemuaBarang(baru);
  revalidateTag(TAG_BARANG, { expire: 0 });

  return new Response(null, { status: 204 });
}