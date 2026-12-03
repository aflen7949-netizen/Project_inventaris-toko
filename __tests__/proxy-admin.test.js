import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy, config } from "@/proxy";
import { buatToken, NAMA_COOKIE } from "@/lib/token";

describe("Proxy rute /admin (Next.js 16)", () => {
  beforeEach(() => {
    vi.stubEnv(
      "SESSION_SECRET",
      "rahasia-uji-coba-minimal-32-karakter-untuk-vitest"
    );
  });

  it("mencocokkan jalur /admin/:path*", () => {
    expect(config.matcher).toContain("/admin/:path*");
  });

  it("mengalihkan ke /login?dari=/admin/barang saat belum ada cookie sesi", async () => {
    const req = new NextRequest("http://localhost:3000/admin/barang");
    const res = await proxy(req);

    expect(res.status).toBe(307);
    const lokasi = new URL(res.headers.get("location"));
    expect(lokasi.pathname).toBe("/login");
    expect(lokasi.searchParams.get("dari")).toBe("/admin/barang");
  });

  it("mengalihkan ke /login saat cookie sesi tidak sah", async () => {
    const req = new NextRequest("http://localhost:3000/admin", {
      headers: { cookie: `${NAMA_COOKIE}=token-palsu` },
    });
    const res = await proxy(req);

    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location")).pathname).toBe("/login");
  });

  it("meloloskan permintaan saat cookie sesi JWT sah", async () => {
    const token = await buatToken({ nama: "admin", peran: "admin" });
    const req = new NextRequest("http://localhost:3000/admin/barang", {
      headers: { cookie: `${NAMA_COOKIE}=${token}` },
    });
    const res = await proxy(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});