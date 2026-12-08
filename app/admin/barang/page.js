// app/admin/barang/page.js
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ambilSemuaBarang } from "@/lib/repo-barang";
import { ambilKategoriTercache } from "@/lib/data-barang-server";
import PesanStatus from "@/components/admin/PesanStatus";
import TabelBarangAdmin from "@/components/admin/TabelBarangAdmin";

export const metadata = { title: "Kelola barang" };

async function KontenKelolaBarang({ searchParams }) {
  const [{ status, kode }, daftarBarang, daftarKategori] = await Promise.all([
    searchParams,
    ambilSemuaBarang(),
    ambilKategoriTercache(),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          Kelola barang ({daftarBarang.length})
        </h1>
        <Link
          href="/admin/barang/baru"
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus size={16} aria-hidden="true" /> Tambah barang
        </Link>
      </div>
      <PesanStatus
        jenis="barang"
        status={status}
        kode={kode}
        tutup="/admin/barang"
      />
      <TabelBarangAdmin
        daftarBarang={daftarBarang}
        daftarKategori={daftarKategori}
      />
    </div>
  );
}

export default function KelolaBarang({ searchParams }) {
  return (
    <Suspense
      fallback={<p className="text-slate-600">Memuat data barang...</p>}
    >
      <KontenKelolaBarang searchParams={searchParams} />
    </Suspense>
  );
}