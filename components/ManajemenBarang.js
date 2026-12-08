"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Boxes, PackageX, Pencil, Trash2, TriangleAlert, Wallet } from "lucide-react";
import FormBarang from "./FormBarang";
import KontrolDaftar from "./KontrolDaftar";
import Paginasi from "./Paginasi";
import Tombol from "./Tombol";
import DialogKonfirmasi from "./DialogKonfirmasi";
import KartuStatistik from "./KartuStatistik";
import LabelStok from "./LabelStok";
import TabelData from "./TabelData";
import { ringkasanStok } from "@/lib/barang";
import { formatRupiah } from "@/lib/format";
import { PILIHAN_URUT, terapkanKueri } from "@/lib/kueri";
import { panggilApi } from "@/lib/klien-api";
import { NAMA_TOKO } from "@/lib/toko";
import { useDebounce } from "@/hooks/useDebounce";

const OPSI_PER_HALAMAN = [5, 10, 20];
const KUERI_AWAL = {
  kata: "",
  kategori: "",
  urut: "nama-naik",
  halaman: 1,
  perHalaman: 5,
};

function bacaKueriDariParams(searchParams) {
  const kata = searchParams.get("kata") ?? "";
  const kategori = searchParams.get("kategori") ?? "";
  const urutRaw = searchParams.get("urut") ?? "nama-naik";
  const urut = PILIHAN_URUT[urutRaw] ? urutRaw : "nama-naik";
  const halaman = Math.max(1, Number(searchParams.get("halaman") ?? "1") || 1);
  const perRaw = Number(searchParams.get("perHalaman") ?? "5");
  const perHalaman = OPSI_PER_HALAMAN.includes(perRaw) ? perRaw : 5;

  return { kata, kategori, urut, halaman, perHalaman };
}

function ManajemenBarangKonten({ barangAwal, daftarKategori, modeAdmin = false }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [daftar, setDaftar] = useState(barangAwal);
  const [diedit, setDiedit] = useState(null);
  const [akanDihapus, setAkanDihapus] = useState(null);
  const [pesan, setPesan] = useState(null);
  const [kueri, setKueri] = useState(() => bacaKueriDariParams(searchParams));

  const kataTunda = useDebounce(kueri.kata, 300);
  const kueriEfektif = { ...kueri, kata: kataTunda };

  useEffect(() => {
    const params = new URLSearchParams();
    if (kueriEfektif.kata.trim()) params.set("kata", kueriEfektif.kata.trim());
    if (kueriEfektif.kategori) params.set("kategori", kueriEfektif.kategori);
    if (kueriEfektif.urut && kueriEfektif.urut !== "nama-naik") {
      params.set("urut", kueriEfektif.urut);
    }
    if (kueriEfektif.halaman > 1) {
      params.set("halaman", String(kueriEfektif.halaman));
    }
    if (kueriEfektif.perHalaman !== 5) {
      params.set("perHalaman", String(kueriEfektif.perHalaman));
    }

    const qs = params.toString();
    const target = qs ? `?${qs}` : "?";
    if (window.location.search !== (qs ? `?${qs}` : "")) {
      router.replace(target, { scroll: false });
    }
  }, [
    kueriEfektif.kata,
    kueriEfektif.kategori,
    kueriEfektif.urut,
    kueriEfektif.halaman,
    kueriEfektif.perHalaman,
    router,
  ]);

  const ringkas = ringkasanStok(daftar);
  const hasil = terapkanKueri(daftar, kueriEfektif);

  useEffect(() => {
    document.title = `Barang (${daftar.length}) – ${NAMA_TOKO}`;
  }, [daftar.length]);

  const ubahKueri = (perubahan) => setKueri((lama) => ({ ...lama, ...perubahan, halaman: 1 }));
  const pindahHalaman = (h) => setKueri((lama) => ({ ...lama, halaman: h }));

  async function muatUlangDariServer() {
    const { ok, data } = await panggilApi("/api/barang");
    if (ok && Array.isArray(data)) {
      setDaftar(data);
      setKueri(KUERI_AWAL);
      setPesan({ jenis: "sukses", teks: "Data dimuat ulang dari server." });
    }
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

  async function ubahStokCepat(barang, selisih) {
    const stokBaru = Math.max(0, (Number(barang.stok) || 0) + selisih);
    if (stokBaru === barang.stok) return;

    const { ok, data } = await panggilApi(`/api/barang/${barang.id}`, "PUT", {
      kode: barang.kode,
      nama: barang.nama,
      kategori: barang.kategori,
      harga: barang.harga,
      stok: stokBaru,
      satuan: barang.satuan,
    });

    if (!ok) {
      setPesan({ jenis: "galat", teks: data?.pesan ?? "Gagal mengubah stok." });
      return;
    }

    setDaftar((lama) => lama.map((b) => (b.id === data.id ? data : b)));
    setPesan({ jenis: "sukses", teks: `Stok ${data.nama} menjadi ${data.stok}.` });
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
      tampil: (b) =>
        modeAdmin ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => ubahStokCepat(b, -1)}
              disabled={b.stok <= 0}
              aria-label={`Kurangi stok ${b.nama}`}
              className="h-6 w-6 rounded border border-slate-300 text-sm font-medium hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              -
            </button>

            <LabelStok stok={b.stok} />

            <button
              type="button"
              onClick={() => ubahStokCepat(b, 1)}
              aria-label={`Tambah stok ${b.nama}`}
              className="h-6 w-6 rounded border border-slate-300 text-sm font-medium hover:bg-slate-100"
            >
              +
            </button>
          </div>
        ) : (
          <LabelStok stok={b.stok} />
        ),
    },
    ...(modeAdmin
      ? [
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
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KartuStatistik label="Jenis barang" nilai={ringkas.jumlahJenis} ikon={Boxes} />
        <KartuStatistik label="Nilai persediaan" nilai={formatRupiah(ringkas.nilaiPersediaan)} ikon={Wallet} />
        <KartuStatistik
          label="Stok menipis"
          nilai={ringkas.menipis}
          ikon={TriangleAlert}
          peringatan={ringkas.menipis > 0}
        />
        <KartuStatistik label="Stok habis" nilai={ringkas.habis} ikon={PackageX} peringatan={ringkas.habis > 0} />
      </div>

      {modeAdmin && (
        <FormBarang
          key={diedit?.id ?? "baru"}
          nilaiAwal={diedit}
          daftar={daftar}
          daftarKategori={daftarKategori}
          onSimpan={simpan}
          onBatal={() => setDiedit(null)}
        />
      )}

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

      <KontrolDaftar kueri={kueri} onUbah={ubahKueri} daftarKategori={daftarKategori} />

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p aria-live="polite">
          {hasil.total === daftar.length
            ? `${hasil.total} barang`
            : `${hasil.total} dari ${daftar.length} barang cocok`}
        </p>

        <label className="flex items-center gap-2">
          <span>Tampil per halaman:</span>
          <select
            value={kueri.perHalaman}
            onChange={(e) => ubahKueri({ perHalaman: Number(e.target.value) })}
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
          daftar.length === 0
            ? "Belum ada barang. Tambahkan lewat menu admin."
            : "Tidak ada barang yang cocok dengan pencarian."
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Paginasi halaman={hasil.halaman} totalHalaman={hasil.totalHalaman} onPindah={pindahHalaman} />
        <Tombol varian="garis" type="button" onClick={muatUlangDariServer}>
          Muat ulang data server
        </Tombol>
      </div>

      {modeAdmin && akanDihapus && (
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

function ManajemenBarangDenganKey(props) {
  const searchParams = useSearchParams();
  return <ManajemenBarangKonten key={searchParams.toString()} {...props} />;
}

export default function ManajemenBarang(props) {
  return (
    <Suspense fallback={<p className="text-slate-600">Memuat filter...</p>}>
      <ManajemenBarangDenganKey {...props} />
    </Suspense>
  );
}