// app/admin/barang/page.js
import { Suspense } from "react";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { ambilSemuaBarang } from "@/lib/repo-barang";
import { ambilKategoriTercache } from "@/lib/data-barang-server";
import TabelData from "@/components/TabelData";
import LabelStok from "@/components/LabelStok";
import TombolHapus from "@/components/admin/TombolHapus";
import PesanStatus from "@/components/admin/PesanStatus";
import { formatRupiah } from "@/lib/format";
import { hapusBarangAksi } from "../aksi";

export const metadata = { title: "Kelola barang" };

async function KontenKelolaBarang({ searchParams }) {
  const [{ status, kode }, daftarBarang, daftarKategori] = await Promise.all([
    searchParams,
    ambilSemuaBarang(),
    ambilKategoriTercache(),
  ]);

  const petaKategori = new Map(daftarKategori.map((k) => [k.id, k.nama]));

  const kolom = [
    { kunci: "kode", judul: "Kode" },
    {
      kunci: "nama",
      judul: "Nama barang",
      tampil: (b) => (
        <Link href={`/barang/${b.id}`} className="font-medium text-teal-700 hover:underline">
          {b.nama}
        </Link>
      ),
    },
    {
      kunci: "kategori",
      judul: "Kategori",
      tampil: (b) => b.kategori ?? petaKategori.get(b.kategori_id) ?? "-",
    },
    {
      kunci: "harga",
      judul: "Harga",
      ratakanan: true,
      tampil: (b) => formatRupiah(b.harga),
    },
    {
      kunci: "stok",
      judul: "Stok",
      tampil: (b) => <LabelStok stok={b.stok} />,
    },
    {
      kunci: "aksi",
      judul: "Aksi",
      tampil: (b) => (
        <div className="flex gap-1">
          <Link
            href={`/admin/barang/${b.id}/edit`}
            className="rounded p-2 text-teal-700 hover:bg-teal-50"
            aria-label={`Edit ${b.nama}`}
          >
            <Pencil size={16} aria-hidden="true" />
          </Link>
          <TombolHapus
            aksi={hapusBarangAksi}
            id={b.id}
            nama={b.nama}
            judul="Hapus barang?"
            pesan={`Barang ${b.nama} (${b.kode}) akan dihapus.`}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Kelola barang ({daftarBarang.length})</h1>
        <Link
          href="/admin/barang/baru"
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus size={16} aria-hidden="true" /> Tambah barang
        </Link>
      </div>
      <PesanStatus jenis="barang" status={status} kode={kode} tutup="/admin/barang" />
      <TabelData kolom={kolom} data={daftarBarang} pesankosong="Belum ada barang." />
    </div>
  );
}

export default function KelolaBarang({ searchParams }) {
  return (
    <Suspense fallback={<p className="text-slate-600">Memuat data barang...</p>}>
      <KontenKelolaBarang searchParams={searchParams} />
    </Suspense>
  );
}