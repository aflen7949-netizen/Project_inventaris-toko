import { revalidateTag } from "next/cache";
import { ambilSemuaBarang, simpanSemuaBarang } from "@/lib/repo-barang";
import { TAG_BARANG } from "@/lib/data-barang-server";
import { ubahBarang, hapusBarang, cariBarang } from "@/lib/barang";
import { skemaBarang, galatPerKolom } from "@/lib/skema";
import { gagal, bacaJson, wajibAdmin } from "@/lib/respons";
import { ambilSesi } from "@/lib/sesi";

const skemaUbahBarang = skemaBarang.partial();

// GET /api/barang/1 -> 200 barang | 400 | 404
export async function GET(_, context) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) return gagal(400, "ID barang harus berupa angka.");

  const daftar = await ambilSemuaBarang();
  const barang = cariBarang(daftar, id);
  if (!barang) return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);

  return Response.json(barang);
}

// PATCH /api/barang/1 body sebagian kolom -> 200 barang | 400 | 401 | 404 | 409
export async function PATCH(request, context) {
  const tolak = await wajibAdmin(ambilSesi); // 401 bila belum masuk
  if (tolak) return tolak;

  const { id } = await context.params;
  if (!/^\d+$/.test(id)) return gagal(400, "ID barang harus berupa angka.");

  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");

  const hasil = skemaUbahBarang.safeParse(isian);
  if (!hasil.success) {
    return gagal(400, "Data ubahan tidak valid.", galatPerKolom(hasil));
  }

  const daftar = await ambilSemuaBarang();
  const lama = cariBarang(daftar, id);
  if (!lama) return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);

  if (
    hasil.data.kode &&
    daftar.some((b) => b.kode === hasil.data.kode && b.id !== lama.id)
  ) {
    return gagal(
      409,
      `Kode ${hasil.data.kode} sudah dipakai barang lain.`,
      { kode: "Kode sudah dipakai barang lain." }
    );
  }

  const baru = ubahBarang(daftar, lama.id, hasil.data);
  await simpanSemuaBarang(baru);
  revalidateTag(TAG_BARANG, { expire: 0 });
  return Response.json(cariBarang(baru, lama.id));
}

// DELETE /api/barang/1 -> 200 { dihapus: barang } | 400 | 401 | 404
export async function DELETE(_, context) {
  const tolak = await wajibAdmin(ambilSesi); // 401 bila belum masuk
  if (tolak) return tolak;

  const { id } = await context.params;
  if (!/^\d+$/.test(id)) return gagal(400, "ID barang harus berupa angka.");

  const daftar = await ambilSemuaBarang();
  const lama = cariBarang(daftar, id);
  if (!lama) return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);

  await simpanSemuaBarang(hapusBarang(daftar, lama.id));
  revalidateTag(TAG_BARANG, { expire: 0 });
  return Response.json({ dihapus: lama });
}