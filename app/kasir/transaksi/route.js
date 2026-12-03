import { revalidateTag } from "next/cache";
import { ambilSemuaBarang, simpanSemuaBarang } from "@/lib/repo-barang";
import { TAG_BARANG } from "@/lib/data-barang-server";
import { hitungRingkasan, kurangiStok } from "@/lib/keranjang";
import { buatSkemaPembayaran, galatPerKolom } from "@/lib/skema";
import { gagal, bacaJson, wajibAdmin } from "@/lib/respons";
import { ambilSesi } from "@/lib/sesi";

// POST /kasir/transaksi
// body: { item: [{ id, jumlah }], pelanggan, metode, bayar } -> 201 transaksi | 400 | 401 | 404 | 409
export async function POST(request) {
  const tolak = await wajibAdmin(ambilSesi);
  if (tolak) return tolak;

  const isian = await bacaJson(request);
  if (!isian) return gagal(400, "Body harus berupa JSON.");
  if (!Array.isArray(isian.item) || isian.item.length === 0) {
    return gagal(400, "Keranjang kosong atau format tidak sah.");
  }

  const daftar = await ambilSemuaBarang();
  const item = [];

  for (const entri of isian.item) {
    const id = Number(entri?.id);
    const jumlah = Number(entri?.jumlah);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(jumlah) || jumlah <= 0) {
      return gagal(400, "Data item transaksi tidak valid.");
    }

    const barang = daftar.find((b) => b.id === id);
    if (!barang) {
      return gagal(404, `Barang dengan id ${id} tidak ditemukan.`);
    }
    if (jumlah > barang.stok) {
      return gagal(409, `Stok ${barang.nama} tidak cukup (sisa ${barang.stok}).`);
    }

    item.push({
      id: barang.id,
      kode: barang.kode,
      nama: barang.nama,
      harga: barang.harga,
      jumlah,
    });
  }

  const ringkasan = hitungRingkasan(item);
  const validasiBayar = buatSkemaPembayaran(ringkasan.total).safeParse({
    pelanggan: isian.pelanggan ?? "",
    metode: isian.metode ?? "tunai",
    bayar: isian.bayar ?? ringkasan.total,
  });

  if (!validasiBayar.success) {
    return gagal(400, "Data transaksi tidak valid.", galatPerKolom(validasiBayar));
  }

  const daftarBaru = kurangiStok(daftar, item);
  await simpanSemuaBarang(daftarBaru);
  revalidateTag(TAG_BARANG, { expire: 0 });

  const { pelanggan, metode } = validasiBayar.data;
  const dibayar = metode === "tunai" ? validasiBayar.data.bayar : ringkasan.total;

  return Response.json(
    {
      nomor: `TRX-${Date.now().toString().slice(-6)}`,
      waktu: new Date().toISOString(),
      pelanggan: pelanggan || "Umum",
      metode,
      item,
      ...ringkasan,
      bayar: dibayar,
      kembalian: dibayar - ringkasan.total,
    },
    { status: 201 }
  );
}