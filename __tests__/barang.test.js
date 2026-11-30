import { describe, it, expect } from "vitest";
import { daftarBarang } from "@/lib/data-barang";
import {
  statusStok,
  kelompokkanPerKategori,
  ringkasanStok,
  rapikanBarang,
  tambahBarang,
  ubahBarang,
  hapusBarang,
  cariBarang,
  barangSekategori,
} from "@/lib/barang";

// ... test lama Anda di sini ...

describe("cariBarang (id dari URL)", () => {
  it.each([
    ["12", "Sabun Cuci Piring"],
    [12, "Sabun Cuci Piring"],
    ["1", "Buku Tulis 58 Lembar"],
  ])("id %j -> %s", (id, nama) => {
    expect(cariBarang(daftarBarang, id)?.nama).toBe(nama);
  });

  it.each(["99", "0", "abc", "1.5", ""])("id %j tidak ditemukan", (id) => {
    expect(cariBarang(daftarBarang, id)).toBeUndefined();
  });
});

describe("barangSekategori", () => {
  it("mengembalikan barang lain di kategori yang sama, urut nama", () => {
    const sabun = cariBarang(daftarBarang, 12);
    expect(barangSekategori(daftarBarang, sabun).map((b) => b.nama)).toEqual([
      "Pasta Gigi",
      "Sabun Mandi",
    ]);
  });
});