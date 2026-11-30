import HalamanBarang from "@/components/HalamanBarang";

export const metadata = { title: "Barang" };

export default function HalamanDaftarBarang() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Manajemen Barang</h1>
      <HalamanBarang />
    </>
  );
}