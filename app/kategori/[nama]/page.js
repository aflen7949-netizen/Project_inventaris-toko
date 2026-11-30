import KartuBarang from "@/components/KartuBarang";
import TombolKembali from "@/components/TombolKembali";
import { daftarBarang, KATEGORI } from "@/lib/data-barang";

export function generateStaticParams() {
  return KATEGORI.map((nama) => ({ nama }));
}

export async function generateMetadata({ params }) {
  const { nama } = await params;
  const namaKategori = decodeURIComponent(nama);
  return { title: `Kategori ${namaKategori}` };
}

export default async function HalamanKategori({ params }) {
  const { nama } = await params;
  const namaKategori = decodeURIComponent(nama);
  const barangKategori = daftarBarang.filter((b) => b.kategori === namaKategori);

  return (
    <div className="space-y-6">
      <TombolKembali />
      <h1 className="text-2xl font-bold">Kategori: {namaKategori}</h1>
      {barangKategori.length === 0 ? (
        <p className="text-slate-600">Tidak ada barang di kategori ini.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {barangKategori.map((b) => (
            <KartuBarang key={b.id} barang={b} />
          ))}
        </div>
      )}
    </div>
  );
}