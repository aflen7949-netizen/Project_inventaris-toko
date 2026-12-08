// app/admin/barang/[id]/edit/page.js
import { notFound } from "next/navigation";
import FormBarangAdmin from "@/components/admin/FormBarangAdmin";
import { ambilBarang } from "@/lib/repo-barang";
import { ambilKategoriTercache } from "@/lib/data-barang-server";

export const metadata = { title: "Edit barang" };

export default async function EditBarang({ params }) {
  const { id } = await params;
  const [barang, daftarKategori] = await Promise.all([
    ambilBarang(id),
    ambilKategoriTercache(),
  ]);
  if (!barang) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Edit {barang.nama}</h1>
      <FormBarangAdmin barang={barang} daftarKategori={daftarKategori} />
    </div>
  );
}