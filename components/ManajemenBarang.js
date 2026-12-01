"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Boxes, Minus, PackageX, Pencil, Plus, Trash2, TriangleAlert, Wallet } from "lucide-react";
import FormBarang from "./FormBarang";
import KontrolDaftar from "./KontrolDaftar";
import Paginasi from "./Paginasi";
import DialogKonfirmasi from "./DialogKonfirmasi";
import KartuStatistik from "./KartuStatistik";
import LabelStok from "./LabelStok";
import TabelData from "./TabelData";
import { ringkasanStok } from "@/lib/barang";
import { formatRupiah } from "@/lib/format";
import { terapkanKueri } from "@/lib/kueri";
import { NAMA_TOKO } from "@/lib/toko";
import { panggilApi } from "@/lib/klien-api";
import { useDebounce } from "@/hooks/useDebounce";

const KUERI_AWAL = { kata: "", kategori: "", urut: "nama-naik", halaman: 1 };
const OPSI_PER_HALAMAN = [5, 10, 20];

export default function ManajemenBarang({ barangAwal = [] }) {
  const [daftar, setDaftar] = useState(Array.isArray(barangAwal) ? barangAwal : []);
  const [diedit, setDiedit] = useState(null);
  const [akanDihapus, setAkanDihapus] = useState(null);
  const [pesan, setPesan] = useState(null);
  const [kueri, setKueri] = useState(KUERI_AWAL);
  const [perHalaman, setPerHalaman] = useState(5);
  const [sibukId, setSibukId] = useState(null);
  const kataTunda = useDebounce(kueri.kata, 300);

  const daftarAman = Array.isArray(daftar) ? daftar : [];
  const ringkas = ringkasanStok(daftarAman);
  const hasilMentah = terapkanKueri(daftarAman, { ...kueri, kata: kataTunda });

  const semuaCocok = Array.isArray(hasilMentah?.semua)
    ? hasilMentah.semua
    : Array.isArray(hasilMentah?.data)
      ? hasilMentah.data
      : [];

  const totalCocok =
    typeof hasilMentah?.total === "number" ? hasilMentah.total : semuaCocok.length;
  const totalHalaman = Math.max(1, Math.ceil(totalCocok / perHalaman));
  const halamanAktif = Math.min(Math.max(1, kueri.halaman), totalHalaman);
  const awalIdx = (halamanAktif - 1) * perHalaman;
  const dataTampil = Array.isArray(hasilMentah?.semua)
    ? hasilMentah.semua.slice(awalIdx, awalIdx + perHalaman)
    : semuaCocok.slice(0, perHalaman);

  useEffect(() => {
    document.title = `Barang (${daftarAman.length}) | ${NAMA_TOKO}`;
  }, [daftarAman.length]);

  const ubahKueri = (perubahan) => setKueri((lama) => ({ ...lama, ...perubahan, halaman: 1 }));
  const pindahHalaman = (h) => setKueri((lama) => ({ ...lama, halaman: h }));

  function ubahPerHalaman(nilaiBaru) {
    setPerHalaman(Number(nilaiBaru));
    setKueri((lama) => ({ ...lama, halaman: 1 }));
  }

  async function ubahStokCepat(barang, selisih) {
    const stokBaru = Math.max(0, Number(barang.stok) + selisih);
    if (stokBaru === Number(barang.stok)) return;

    setSibukId(barang.id);
    const { ok, data } = await panggilApi(`/api/barang/${barang.id}`, "PUT", {
      kode: barang.kode,
      nama: barang.nama,
      kategori: barang.kategori,
      harga: String(barang.harga),
      stok: String(stokBaru),
      satuan: barang.satuan,
    });
    setSibukId(null);

    if (!ok) {
      setPesan({ jenis: "galat", teks: data?.pesan ?? "Gagal mengubah stok barang." });
      return;
    }

    setDaftar((lama) => lama.map((b) => (b.id === data.id ? data : b)));
    setPesan({
      jenis: "sukses",
      teks: `Stok ${data.nama} menjadi ${data.stok} ${data.satuan}.`,
    });
  }

  async function simpan(isian) {
    const { ok, data } = diedit
      ? await panggilApi(`/api/barang/${diedit.id}`, "PUT", isian)
      : await panggilApi("/api/barang", "POST", isian);

    if (!ok) {
      setPesan({ jenis: "galat", teks: data?.pesan ?? "Gagal menyimpan barang." });
      return { ok: false, galat: data?.galat };
    }

    if (diedit) {
      setDaftar((lama) => lama.map((b) => (b.id === data.id ? data : b)));
      setPesan({ jenis: "sukses", teks: `${data.nama} berhasil diperbarui.` });
      setDiedit(null);
    } else {
      setDaftar((lama) => [...lama, data]);
      setPesan({ jenis: "sukses", teks: `${data.nama} berhasil ditambahkan.` });
    }
    return { ok: true };
  }

  async function konfirmasiHapus() {
    const target = akanDihapus;
    setAkanDihapus(null);
    const { ok, data } = await panggilApi(`/api/barang/${target.id}`, "DELETE");

    if (!ok) {
      setPesan({ jenis: "galat", teks: data?.pesan ?? "Gagal menghapus barang." });
      return;
    }

    setDaftar((lama) => lama.filter((b) => b.id !== target.id));
    setPesan({ jenis: "sukses", teks: `${target.nama} dihapus.` });
    if (diedit?.id === target.id) setDiedit(null);
  }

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
    { kunci: "kategori", judul: "Kategori" },
    { kunci: "harga", judul: "Harga", ratakanan: true, tampil: (b) => formatRupiah(b.harga) },
    {
      kunci: "stok",
      judul: "Stok",
      tampil: (b) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={sibukId === b.id || b.stok <= 0}
            onClick={() => ubahStokCepat(b, -1)}
            className="rounded border border-slate-200 p-1 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Kurangi stok ${b.nama}`}
            title="Kurangi stok 1"
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <LabelStok stok={b.stok} />
          <button
            type="button"
            disabled={sibukId === b.id}
            onClick={() => ubahStokCepat(b, 1)}
            className="rounded border border-slate-200 p-1 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Tambah stok ${b.nama}`}
            title="Tambah stok 1"
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </div>
      ),
    },
    {
      kunci: "aksi",
      judul: "Aksi",
      tampil: (b) => (
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setDiedit(b)}
            className="rounded p-2 text-teal-700 hover:bg-teal-50"
            aria-label={`Edit ${b.nama}`}
          >
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setAkanDihapus(b)}
            className="rounded p-2 text-red-600 hover:bg-red-50"
            aria-label={`Hapus ${b.nama}`}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KartuStatistik label="Jenis barang" nilai={ringkas.jumlahJenis} ikon={Boxes} />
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

      <FormBarang
        key={diedit?.id ?? "baru"}
        nilaiAwal={diedit}
        daftar={daftarAman}
        onSimpan={simpan}
        onBatal={() => setDiedit(null)}
      />

      {pesan && (
        <p
          role={pesan.jenis === "galat" ? "alert" : "status"}
          className={`rounded-lg px-4 py-2 ${
            pesan.jenis === "galat" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {pesan.teks}
        </p>
      )}

      <KontrolDaftar kueri={kueri} onUbah={ubahKueri} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600" aria-live="polite">
          {totalCocok === daftarAman.length
            ? `${totalCocok} barang`
            : `${totalCocok} dari ${daftarAman.length} barang cocok`}
        </p>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <span>Tampil per halaman</span>
          <select
            value={perHalaman}
            onChange={(e) => ubahPerHalaman(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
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
        data={dataTampil}
        pesankosong={
          daftarAman.length === 0
            ? "Belum ada barang. Tambahkan lewat form di atas."
            : "Tidak ada barang yang cocok dengan pencarian."
        }
      />

      <Paginasi halaman={halamanAktif} totalHalaman={totalHalaman} onPindah={pindahHalaman} />

      {akanDihapus && (
        <DialogKonfirmasi
          judul="Hapus barang?"
          pesan={`${akanDihapus.nama} (${akanDihapus.kode}) akan dihapus dari daftar.`}
          onYa={konfirmasiHapus}
          onBatal={() => setAkanDihapus(null)}
        />
      )}
    </div>
  );
}