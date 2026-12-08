import Link from "next/link";
import { ambilRiwayat } from "@/lib/repo-laporan";
import { formatRupiah } from "@/lib/format";
import TabelData from "@/components/TabelData";
import PaginasiTautan from "@/components/admin/PaginasiTautan";

export const metadata = { title: "Riwayat transaksi" };

export default async function RiwayatTransaksi({ searchParams }) {
  const { hal = "1" } = await searchParams;
  const r = await ambilRiwayat({ halaman: Number(hal) || 1 });

  const kolom = [
    {
      kunci: "nomor",
      judul: "Nomor",
      tampil: (t) => (
        <Link href={`/admin/transaksi/${t.nomor}`} className="font-medium text-teal-700 hover:underline">
          {t.nomor}
        </Link>
      ),
    },
    { kunci: "waktu", judul: "Waktu" },
    { kunci: "pelanggan", judul: "Pelanggan" },
    { kunci: "metode", judul: "Metode", tampil: (t) => t.metode.toUpperCase() },
    { kunci: "total", judul: "Total", ratakanan: true, tampil: (t) => formatRupiah(t.total) },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Riwayat transaksi ({r.total})</h1>
      <TabelData kolom={kolom} data={r.daftar} pesanKosong="Belum ada transaksi." />
      <PaginasiTautan
        halaman={r.halaman}
        jumlahHalaman={r.jumlahHalaman}
        buatHref={(h) => (h > 1 ? `/admin/transaksi?hal=${h}` : "/admin/transaksi")}
      />
    </div>
  );
}