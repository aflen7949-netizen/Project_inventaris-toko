// app/admin/kategori/[id]/edit/page.js
import { notFound } from "next/navigation";
import FormKategori from "@/components/admin/FormKategori";
import { ambilKategori } from "@/lib/repo-kategori";

export const metadata = { title: "Edit kategori" };

export default async function EditKategori({ params }) {
  const { id } = await params;
  const kategori = await ambilKategori(id);
  if (!kategori) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Edit kategori {kategori.nama}</h1>
      <FormKategori kategori={kategori} />
    </div>
  );
}