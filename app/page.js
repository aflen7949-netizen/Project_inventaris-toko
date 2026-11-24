"use client";

import { useState } from "react";
import { Boxes, PackageX, Plus, TriangleAlert, Wallet, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Bagian from "@/components/Bagian";
import KartuBarang from "@/components/KartuBarang";
import KartuStatistik from "@/components/KartuStatistik";
import LabelStok from "@/components/LabelStok";
import TabelData from "@/components/TabelData";
import { daftarBarang, KATEGORI } from "@/lib/data-barang";
import { kelompokkanPerKategori, ringkasanStok } from "@/lib/barang";
import { formatRupiah } from "@/lib/format";

const NAMA_TOKO = "Toko Maju Jaya";

const KOLOM = [
  { kunci: "kode", judul: "Kode" },
  { kunci: "nama", judul: "Nama barang" },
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
];

export default function Beranda() {
  const [barangList, setBarangList] = useState(daftarBarang);
  const [bukaForm, setBukaForm] = useState(false);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState(KATEGORI[0] ?? "Umum");
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState("");

  const ringkas = ringkasanStok(barangList);
  const perkategori = kelompokkanPerKategori(barangList);

  function handleTambah(e) {
    e.preventDefault();
    if (!nama.trim()) return;

    const itemBaru = {
      id: Date.now(),
      kode: kode.trim() || `BRG-${barangList.length + 1}`,
      nama: nama.trim(),
      kategori,
      harga: Number(harga) || 0,
      stok: Number(stok) || 0,
    };

    setBarangList((prev) => [...prev, itemBaru]);
    setKode("");
    setNama("");
    setKategori(KATEGORI[0] ?? "Umum");
    setHarga("");
    setStok("");
    setBukaForm(false);
  }

  return (
    <>
      <Navbar namaToko={NAMA_TOKO} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Katalog Inventaris</h1>

          <button
            type="button"
            onClick={() => setBukaForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            {bukaForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {bukaForm ? "Tutup Form" : "Tambah Barang"}
          </button>
        </div>

        {bukaForm && (
          <form
            onSubmit={handleTambah}
            className="mt-6 grid grid-cols-1 gap-4 rounded-xl border bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <input
              type="text"
              placeholder="Kode (mis. ATK-009)"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              className="rounded-lg border bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Nama barang *"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="rounded-lg border bg-white px-3 py-2 text-sm"
            />
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="rounded-lg border bg-white px-3 py-2 text-sm"
            >
              {KATEGORI.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Harga (Rp)"
              value={harga}
              onChange={(e) => setHarga(e.target.value)}
              min="0"
              className="rounded-lg border bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Stok"
              value={stok}
              onChange={(e) => setStok(e.target.value)}
              min="0"
              className="rounded-lg border bg-white px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-5">
              <button
                type="button"
                onClick={() => setBukaForm(false)}
                className="rounded-lg border px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Simpan Barang
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KartuStatistik
            label="Jenis barang"
            nilai={ringkas.jumlahJenis}
            ikon={Boxes}
          />
          <KartuStatistik
            label="Nilai persediaan"
            nilai={formatRupiah(ringkas.nilaiPersediaan)}
            ikon={Wallet}
          />
          <KartuStatistik
            label="Stok menipis"
            nilai={ringkas.menipis}
            ikon={TriangleAlert}
            peringatan={ringkas.menipis > 0}
          />
          <KartuStatistik
            label="Stok habis"
            nilai={ringkas.habis}
            ikon={PackageX}
            peringatan={ringkas.habis > 0}
          />
        </div>

        <Bagian
          id="katalog"
          judul="Katalog per kategori"
          keterangan={`${KATEGORI.length} kategori, ${barangList.length} barang`}
        >
          {KATEGORI.map((kat) => (
            <div key={kat} className="mb-8">
              <h3 className="mb-3 font-semibold text-slate-700">
                {kat}{" "}
                <span className="text-sm font-normal text-slate-500">
                  ({perkategori[kat]?.length ?? 0})
                </span>
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(perkategori[kat] ?? []).map((b) => (
                  <KartuBarang key={b.id} barang={b} />
                ))}
              </div>
            </div>
          ))}
        </Bagian>

        <Bagian id="tabel" judul="Tabel barang">
          <TabelData kolom={KOLOM} data={barangList} />
        </Bagian>
      </main>
      <Footer namaToko={NAMA_TOKO} />
    </>
  );
}