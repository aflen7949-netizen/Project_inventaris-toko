import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const mockAmbilSesi = vi.fn();
const mockAmbilSemuaBarang = vi.fn();
const mockAmbilBarang = vi.fn();
const mockKodeDipakai = vi.fn();
const mockSimpanBarangBaru = vi.fn();
const mockHapusBarangById = vi.fn();
const mockKurangiStokBarang = vi.fn();

vi.mock("@/lib/sesi", () => ({
  ambilSesi: () => mockAmbilSesi(),
}));

vi.mock("@/lib/repo-barang", () => ({
  ambilSemuaBarang: () => mockAmbilSemuaBarang(),
  ambilBarang: (id) => mockAmbilBarang(id),
  kodeDipakai: (kode, kecualiId) => mockKodeDipakai(kode, kecualiId),
  simpanBarangBaru: (data) => mockSimpanBarangBaru(data),
  hapusBarangById: (id) => mockHapusBarangById(id),
  kurangiStokBarang: (item) => mockKurangiStokBarang(item),
}));

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
}));

import { GET, POST } from "@/app/api/barang/route";
import { PUT, DELETE } from "@/app/api/barang/[id]/route";
import { POST as POST_TRANSAKSI } from "@/app/api/transaksi/route";

const jsonReq = (url, method, body) =>
  new NextRequest(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

describe("Route Handler API yang dilindungi admin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAmbilSemuaBarang.mockResolvedValue([
      {
        id: 1,
        kode: "ATK-001",
        nama: "Buku Tulis",
        kategori: "Alat Tulis",
        harga: 15000,
        stok: 20,
        satuan: "pcs",
      },
    ]);
    mockKodeDipakai.mockResolvedValue(false);
    mockSimpanBarangBaru.mockImplementation(async (data) => ({
      id: 13,
      ...data,
      harga: Number(data.harga),
      stok: Number(data.stok),
    }));
    mockHapusBarangById.mockResolvedValue(true);
    mockKurangiStokBarang.mockResolvedValue(undefined);
  });

  it("tetap mengizinkan GET /api/barang tanpa sesi", async () => {
    mockAmbilSesi.mockResolvedValue(null);
    const req = new NextRequest("http://localhost:3000/api/barang");
    const res = await GET(req);

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveLength(1);
  });

  it("menolak POST /api/barang dengan 401 jika belum masuk", async () => {
    mockAmbilSesi.mockResolvedValue(null);
    const req = jsonReq("http://localhost:3000/api/barang", "POST", {
      kode: "ATK-004",
      nama: "Penggaris 30 cm",
      kategori: "Alat Tulis",
      harga: "25000",
      stok: "10",
      satuan: "pcs",
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(mockSimpanBarangBaru).not.toHaveBeenCalled();
  });

  it("mengizinkan POST /api/barang dengan 201 jika sesi admin ada", async () => {
    mockAmbilSesi.mockResolvedValue({ nama: "admin", peran: "admin" });
    const req = jsonReq("http://localhost:3000/api/barang", "POST", {
      kode: "ATK-004",
      nama: "Penggaris 30 cm",
      kategori: "Alat Tulis",
      harga: "25000",
      stok: "10",
      satuan: "pcs",
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    expect(mockSimpanBarangBaru).toHaveBeenCalledTimes(1);
  });

  it("menolak PUT dan DELETE /api/barang/[id] dengan 401 jika belum masuk", async () => {
    mockAmbilSesi.mockResolvedValue(null);
    const ctx = { params: Promise.resolve({ id: "1" }) };

    const resPut = await PUT(
      jsonReq("http://localhost:3000/api/barang/1", "PUT", {
        kode: "ATK-001",
        nama: "Buku Tulis",
        kategori: "Alat Tulis",
        harga: 15000,
        stok: 5,
        satuan: "pcs",
      }),
      ctx
    );
    expect(resPut.status).toBe(401);

    const resDelete = await DELETE(
      new NextRequest("http://localhost:3000/api/barang/1", {
        method: "DELETE",
      }),
      ctx
    );
    expect(resDelete.status).toBe(401);
  });

  it("tetap memproses POST /api/transaksi tanpa sesi admin", async () => {
    mockAmbilSesi.mockResolvedValue(null);
    const reqTransaksi = jsonReq(
      "http://localhost:3000/api/transaksi",
      "POST",
      {
        item: [{ id: 1, jumlah: 2 }],
        pelanggan: "",
        metode: "qris",
        bayar: "",
      }
    );
    const res = await POST_TRANSAKSI(reqTransaksi);
    expect(res.status).toBe(201);
  });
});