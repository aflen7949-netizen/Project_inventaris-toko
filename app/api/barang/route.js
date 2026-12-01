import { revalidateTag } from "next/cache";
import { ambilSemuaBarang, simpanSemuaBarang } from "@/lib/repo-barang";
import { TAG_BARANG } from "@/lib/data-barang-server";
import { tambahBarang } from "@/lib/barang";
import { skemaBarang, galatPerKolom } from "@/lib/skema";
import { gagal, bacaJson } from "@/lib/respons";
import { terapkanKueri } from "@/lib/kueri";

// GET /api/barang?kata=sabun&kategori=Kebersihan&urut=nama-naik&halaman=1
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const kata = (searchParams.get("kata") ?? "").trim().toLowerCase();
  const kategori = searchParams.get("kategori") ?? "";
  const urut = searchParams.get("urut");
  const halaman = searchParams.get("halaman");

  const daftar = await ambilSemuaBarang();
  const disaring = daftar
    .filter(
      (b) =>
        !kata ||
        b.nama.toLowerCase().includes(kata) ||
        b.kode.toLowerCase().includes(kata)
    )
    .filter((b) => !kategori || b.kategori === kategori);

  if (urut || halaman) {
    const hasil = terapkanKueri(disaring, {
      kata: "",
      kategori: "",
      urut: urut ?? "nama-naik",
      halaman: Number(halaman) || 1,
    });
    return Response.json(hasil);
  }

  return Response.json(disaring);
}

// POST /api/barang body: { kode, nama, kategori, harga, stok, satuan } -> 201 barang baru
export async function POST(request) {
  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");

  const hasil = skemaBarang.safeParse(isian);
  if (!hasil.success) {
    return gagal(400, "Data barang tidak valid.", galatPerKolom(hasil));
  }

  const daftar = await ambilSemuaBarang();
  if (daftar.some((b) => b.kode === hasil.data.kode)) {
    return gagal(409, `Kode ${hasil.data.kode} sudah dipakai barang lain.`, {
      kode: "Kode sudah dipakai barang lain.",
    });
  }

  const baru = tambahBarang(daftar, hasil.data);
  await simpanSemuaBarang(baru);
  revalidateTag(TAG_BARANG, { expire: 0 });

  const barang = baru.at(-1);
  return Response.json(barang, {
    status: 201,
    headers: { Location: `/api/barang/${barang.id}` },
  });
}