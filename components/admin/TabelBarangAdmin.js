"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import KontrolDaftar from "@/components/KontrolDaftar";
import Paginasi from "@/components/Paginasi";
import TabelData from "@/components/TabelData";
import LabelStok from "@/components/LabelStok";
import TombolHapus from "@/components/admin/TombolHapus";
import { formatRupiah } from "@/lib/format";
import { terapkanKueri } from "@/lib/kueri";
import { useDebounce } from "@/hooks/useDebounce";
import { hapusBarangAksi } from "@/app/admin/aksi";

const OPSI_PER_HALAMAN = [5, 10, 20];

export default function TabelBarangAdmin({ daftarBarang, daftarKategori }) {
  const [kueri, setKueri] = useState({
    kata: "",
    kategori: "",
    urut: "nama-naik",
    halaman: 1,
    perHalaman: 5,
  });

  const kataTunda = useDebounce(kueri.kata, 300);
  const kueriEfektif = { ...kueri, kata: kataTunda };

  const petaKategori = new Map(daftarKategori.map((k) => [k.id, k.nama]));
  const daftarSiap = daftarBarang.map((b) => ({
    ...b,
    kategori: b.kategori ?? petaKategori.get(b.kategori_id) ?? "-",
  }));

  const hasil = terapkanKueri(daftarSiap, kueriEfektif);

  const ubahKueri = (perubahan) =>
    setKueri((lama) => ({ ...lama, ...perubahan, halaman: 1 }));
  const pindahHalaman = (h) => setKueri((lama) => ({ ...lama, halaman: h }));

  const kolom = [
    { kunci: "kode", judul: "Kode" },
    {
      kunci: "nama",
      judul: "Nama barang",
      tampil: (b) => (
        <Link
          href={`/barang/${b.id}`}
          className="font-medium text-teal-700 hover:underline"
        >
          {b.nama}
        </Link>
      ),
    },
    { kunci: "kategori", judul: "Kategori" },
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
      <KontrolDaftar
        kueri={kueri}
        onUbah={ubahKueri}
        daftarKategori={daftarKategori.map((k) => k.nama)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p aria-live="polite">
          {hasil.total === daftarSiap.length
            ? `${hasil.total} barang`
            : `${hasil.total} dari ${daftarSiap.length} barang cocok`}
        </p>

        <label className="flex items-center gap-2">
          <span>Tampil per halaman:</span>
          <select
            value={kueri.perHalaman}
            onChange={(e) =>
              ubahKueri({ perHalaman: Number(e.target.value) })
            }
            className="rounded-lg border border-slate-300 px-2 py-1 text-slate-800"
          >
            {OPSI_PER_HALAMAN.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <TabelData
        kolom={kolom}
        data={hasil.data}
        pesankosong={
          daftarSiap.length === 0
            ? "Belum ada barang."
            : "Tidak ada barang yang cocok dengan pencarian."
        }
      />

      <Paginasi
        halaman={hasil.halaman}
        totalHalaman={hasil.totalHalaman}
        onPindah={pindahHalaman}
      />
    </div>
  );
}