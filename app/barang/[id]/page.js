import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import LabelStok from "@/components/LabelStok";
import TombolKembali from "@/components/TombolKembali";
import { daftarBarang } from "@/lib/data-barang";
import { barangSekategori, cariBarang } from "@/lib/barang";
import { formatRupiah } from "@/lib/format";
import MemuatDetail from "./loading";

export function generateStaticParams() {
  return daftarBarang.map((b) => ({ id: String(b.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const barang = cariBarang(daftarBarang, id);
  return { title: barang ? barang.nama : "Barang tidak ditemukan" };
}

async function KontenDetailBarang({ params }) {
  const { id } = await params;
  const barang = cariBarang(daftarBarang, id);

  if (!barang) notFound();

  const serupa = barangSekategori(daftarBarang, barang);
  const baris = [
    ["Kode", barang.kode],
    ["Kategori", barang.kategori],
    ["Harga", `${formatRupiah(barang.harga)} / ${barang.satuan}`],
    ["Stok", <LabelStok key="stok" stok={barang.stok} />],
    ["Nilai persediaan", formatRupiah(barang.harga * barang.stok)],
  ];

  return (
    <article className="space-y-6">
      <TombolKembali />
      <div>
        <p className="text-sm text-slate-500">Barang #{barang.id}</p>
        <h1 className="text-2xl font-bold">{barang.nama}</h1>
      </div>

      <dl className="grid gap-x-6 gap-y-3 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-[12rem_1fr]">
        {baris.map(([label, isi]) => (
          <div key={label} className="contents">
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-medium">{isi}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="judul-serupa">
        <h2 id="judul-serupa" className="mb-2 text-lg font-bold">
          Barang lain di kategori {barang.kategori}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {serupa.map((b) => (
            <li key={b.id}>
              <Link
                href={`/barang/${b.id}`}
                className="inline-block rounded-full border border-slate-300 bg-white px-3 py-1 text-sm hover:border-teal-700"
              >
                {b.nama}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export default function DetailBarang({ params }) {
  return (
    <Suspense fallback={<MemuatDetail />}>
      <KontenDetailBarang params={params} />
    </Suspense>
  );
}