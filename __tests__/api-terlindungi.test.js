import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("server-only", () => ({}));

const mockAmbilSesi = vi.fn();
const mockAmbilSemuaBarang = vi.fn();
const mockSimpanSemuaBarang = vi.fn();

vi.mock("@/lib/sesi", () => ({
  ambilSesi: () => mockAmbilSesi(),
}));

vi.mock("@/lib/repo-barang", () => ({
  ambilSemuaBarang: () => mockAmbilSemuaBarang(),
  simpanSemuaBarang: (data) => mockSimpanSemuaBarang(data),
}));

vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
}));

import { GET, POST } from "@/app/api/barang/route";
import { PATCH, DELETE } from "@/app/api/barang/[id]/route";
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
    mockSimpanSemuaBarang.mockResolvedValue(undefined);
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
    expect(mockSimpanSemuaBarang).not.toHaveBeenCalled();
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
    expect(mockSimpanSemuaBarang).toHaveBeenCalledTimes(1);
  });

  it("menolak PATCH dan DELETE /api/barang/[id] dengan 401 jika belum masuk", async () => {
    mockAmbilSesi.mockResolvedValue(null);
    const ctx = { params: Promise.resolve({ id: "1" }) };

    const resPatch = await PATCH(
      jsonReq("http://localhost:3000/api/barang/1", "PATCH", { stok: 5 }),
      ctx
    );
    expect(resPatch.status).toBe(401);

    const resDelete = await DELETE(
      new NextRequest("http://localhost:3000/api/barang/1", {
        method: "DELETE",
      }),
      ctx
    );
    expect(resDelete.status).toBe(401);
  });

  it("menolak POST /api/transaksi dengan 401 jika belum masuk", async () => {
    mockAmbilSesi.mockResolvedValue(null);
    const reqDitolak = jsonReq(
      "http://localhost:3000/api/transaksi",
      "POST",
      { item: [{ id: 1, jumlah: 2 }] }
    );
    expect((await POST_TRANSAKSI(reqDitolak)).status).toBe(401);
  });
});