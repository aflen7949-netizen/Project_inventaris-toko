import { ambilSemuaBarang } from "@/lib/repo-barang";
import { ringkasanStok } from "@/lib/barang";

// GET /api/ringkasan -> 200 ringkasanStok
export async function GET() {
  const daftar = await ambilSemuaBarang();
  return Response.json(ringkasanStok(daftar));
}