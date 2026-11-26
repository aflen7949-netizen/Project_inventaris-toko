"use client";
import { useFetch } from "@/hooks/useFetch";

export default function JumlahKategori() {
  const { data, memuat, galat } = useFetch("/data/barang.json");

  if (memuat) return <p className="text-sm text-slate-500">Menghitung kategori...</p>;
  if (galat || !Array.isArray(data)) return null;

  const hitungan = data.reduce((acc, item) => {
    acc[item.kategori] = (acc[item.kategori] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-wrap gap-2 text-sm">
      {Object.entries(hitungan).map(([kat, jml]) => (
        <span
          key={kat}
          className="rounded-full bg-slate-100 px-3 py-1 text-slate-700"
        >
          {kat}: <strong>{jml}</strong>
        </span>
      ))}
    </div>
  );
}