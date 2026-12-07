"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { ambilSesi, simpanSesi, hapusSesi, cocokKredensial } from "@/lib/sesi";
import {
  ambilBarang,
  kodeDipakai,
  simpanBarangBaru,
  perbaruiBarang,
  hapusBarangById,
} from "@/lib/repo-barang";
import { TAG_BARANG } from "@/lib/data-barang-server";
import { skemaBarang, skemaMasuk, galatPerKolom } from "@/lib/skema";

function isianDari(formData, kolom) {
  return Object.fromEntries(kolom.map((k) => [k, String(formData.get(k) ?? "")]));
}

const KOLOM_BARANG = ["kode", "nama", "kategori", "harga", "stok", "satuan"];

export async function simpanBarang(keadaanLama, formData) {
  if (!(await ambilSesi())) redirect("/login");
  const isian = isianDari(formData, KOLOM_BARANG);
  const id = formData.get("id") ? Number(formData.get("id")) : null;

  const hasil = skemaBarang.safeParse(isian);
  if (!hasil.success) {
    return { pesan: "Periksa kembali isian yang ditandai.", galat: galatPerKolom(hasil), isian };
  }
  if (id !== null && !(await ambilBarang(id))) {
    return { pesan: "Barang sudah tidak ada.", galat: {}, isian };
  }
  if (await kodeDipakai(hasil.data.kode, id)) {
    return {
      pesan: "Periksa kembali isian yang ditandai.",
      galat: { kode: "Kode sudah dipakai barang lain." },
      isian,
    };
  }

  if (id === null) await simpanBarangBaru(hasil.data);
  else await perbaruiBarang(id, hasil.data);

  updateTag(TAG_BARANG);
  redirect("/admin/barang");
}

export async function hapusBarangAksi(formData) {
  if (!(await ambilSesi())) redirect("/login");
  if (await hapusBarangById(formData.get("id"))) updateTag(TAG_BARANG);
  redirect("/admin/barang");
}

export async function masuk(keadaanLama, formData) {
  const isian = isianDari(formData, ["nama", "sandi"]);
  const hasil = skemaMasuk.safeParse(isian);
  if (!hasil.success) return { pesan: "", galat: galatPerKolom(hasil), nama: isian.nama };
  if (!cocokKredensial(hasil.data.nama, hasil.data.sandi)) {
    return { pesan: "Nama pengguna atau kata sandi salah.", galat: {}, nama: isian.nama };
  }
  await simpanSesi(hasil.data.nama);
  const dari = String(formData.get("dari") ?? "");
  redirect(dari.startsWith("/admin") ? dari : "/admin");
}

export async function keluar() {
  await hapusSesi();
  redirect("/login");
}