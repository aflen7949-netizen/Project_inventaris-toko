import { notFound } from "next/navigation";
import FormBarangAdmin from "@/components/admin/FormBarangAdmin";
import { ambilBarangTercache } from "@/lib/data-barang-server";
import { cariBarang } from "@/lib/barang";

export const metadata = { title: "Edit barang" };

export default async function EditBarang({ params }) {
  const { id } = await params;
  const barang = cariBarang(await ambilBarangTercache(), id);
  if (!barang) notFound();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Edit {barang.nama}</h1>
      <FormBarangAdmin barang={barang} />
    </div>
  );
}