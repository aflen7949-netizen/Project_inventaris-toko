import { ambilPelangganRingkas } from "@/lib/repo-laporan";

export async function GET() {
  return Response.json(await ambilPelangganRingkas());
}