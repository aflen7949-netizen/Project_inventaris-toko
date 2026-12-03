import { Suspense } from "react";
import FormMasuk from "@/components/admin/FormMasuk";

export const metadata = { title: "Masuk" };

export default function HalamanMasuk() {
  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Masuk admin</h1>
      <p className="text-slate-600">
        Halaman kelola barang hanya untuk admin toko.
      </p>
      {/* FormMasuk membaca ?dari dari URL (useSearchParams) -> perlu Suspense */}
      <Suspense fallback={<p className="text-slate-500">Memuat form...</p>}>
        <FormMasuk />
      </Suspense>
    </div>
  );
}