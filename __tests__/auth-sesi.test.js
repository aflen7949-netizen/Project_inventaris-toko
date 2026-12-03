import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { buatToken, bacaToken } from "@/lib/token";
import { cocokKredensial } from "@/lib/sesi";
import { skemaMasuk, galatPerKolom } from "@/lib/skema";
import { wajibAdmin } from "@/lib/respons";

describe("Token JWT & kredensial admin", () => {
  beforeEach(() => {
    vi.stubEnv(
      "SESSION_SECRET",
      "rahasia-uji-coba-minimal-32-karakter-untuk-vitest"
    );
    vi.stubEnv("ADMIN_USERNAME", "admin");
    vi.stubEnv("ADMIN_PASSWORD", "sandi-rahasia-123");
  });

  it("membuat dan membaca kembali payload token yang sah", async () => {
    const token = await buatToken({ nama: "admin", peran: "admin" });
    expect(typeof token).toBe("string");

    const data = await bacaToken(token);
    expect(data).toMatchObject({ nama: "admin" });
  });

  it("menolak token kosong, rusak, atau token dengan secret berbeda", async () => {
    expect(await bacaToken("")).toBeNull();
    expect(await bacaToken(undefined)).toBeNull();
    expect(await bacaToken("token.rusak.saja")).toBeNull();

    const token = await buatToken({ nama: "admin", peran: "admin" });
    vi.stubEnv(
      "SESSION_SECRET",
      "rahasia-berbeda-sama-sekali-minimal-32-karakter"
    );
    expect(await bacaToken(token)).toBeNull();
  });

  it("memverifikasi username dan password admin dengan benar", () => {
    expect(cocokKredensial("admin", "sandi-rahasia-123")).toBe(true);
    expect(cocokKredensial("admin", "salah")).toBe(false);
    expect(cocokKredensial("kasir", "sandi-rahasia-123")).toBe(false);
    expect(cocokKredensial("", "")).toBe(false);
  });
});

describe("Skema login & penjaga API wajibAdmin", () => {
  it("menolak nama pengguna dan kata sandi kosong", () => {
    const hasil = skemaMasuk.safeParse({ nama: "", sandi: "" });
    expect(hasil.success).toBe(false);
    const galat = galatPerKolom(hasil);
    expect(galat.nama).toBeTruthy();
    expect(galat.sandi).toBeTruthy();
  });

  it("mengembalikan 401 jika sesi tidak ada dan null jika sesi sah", async () => {
    const tolak = await wajibAdmin(async () => null);
    expect(tolak?.status).toBe(401);

    const izinkan = await wajibAdmin(async () => ({
      nama: "admin",
      peran: "admin",
    }));
    expect(izinkan).toBeNull();
  });
});