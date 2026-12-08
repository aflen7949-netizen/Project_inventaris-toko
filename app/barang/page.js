import Link from "next/link";
import HalamanBarang from "@/components/HalamanBarang";
import { ambilKategoriTercache } from "@/lib/data-barang-server";

export const metadata = { title: "Barang", description: "Katalog barang Toko Maju Jaya." };

export default async function HalamanDaftarBarang() {
  const kategori = await ambilKategoriTercache();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Katalog Barang</h1>
        <Link href="/admin/barang" className="text-sm font-semibold text-teal-700 hover:underline">
          Kelola barang (admin) →
        </Link>
      </div>
      <HalamanBarang daftarKategori={kategori.map((k) => k.nama)} />
    </>
  );
}
