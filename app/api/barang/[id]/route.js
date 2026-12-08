import { revalidateTag } from "next/cache";
import { ambilBarang, perbaruiBarang, hapusBarangById } from "@/lib/repo-barang";
import { TAG_BARANG, TAG_KATEGORI } from "@/lib/data-barang-server";
import { skemaBarang, galatPerkolom } from "@/lib/skema";
import { gagal, bacaJson, wajibAdmin, gagalDariDb } from "@/lib/respons";
import { ambilSesi } from "@/lib/sesi";

export async function GET(request, { params }) {
  const { id } = await params;
  const barang = await ambilBarang(id);
  if (!barang) return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);
  return Response.json(barang);
}

export async function PUT(request, { params }) {
  const tolak = await wajibAdmin(ambilSesi);
  if (tolak) return tolak;

  const { id } = await params;
  const lama = await ambilBarang(id);
  if (!lama) return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);

  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");

  const hasil = skemaBarang.safeParse(isian);
  if (!hasil.success) return gagal(400, "Data barang tidak valid.", galatPerkolom(hasil));

  let barang;
  try {
    barang = await perbaruiBarang(lama.id, hasil.data);
  } catch (err) {
    return gagalDariDb(err);
  }

  revalidateTag(TAG_BARANG, { expire: 0 });
  revalidateTag(TAG_KATEGORI, { expire: 0 });
  return Response.json(barang);
}

export async function DELETE(request, { params }) {
  const tolak = await wajibAdmin(ambilSesi);
  if (tolak) return tolak;

  const { id } = await params;
  try {
    if (!(await hapusBarangById(id))) return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);
  } catch (err) {
    return gagalDariDb(err);
  }

  revalidateTag(TAG_BARANG, { expire: 0 });
  revalidateTag(TAG_KATEGORI, { expire: 0 });
  return new Response(null, { status: 204 });
}