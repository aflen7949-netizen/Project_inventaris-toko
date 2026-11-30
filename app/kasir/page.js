import HalamanKasir from "@/components/kasir/HalamanKasir";

export const metadata = { title: "Kasir" };

export default function HalamanKasirPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Kasir</h1>
      <HalamanKasir />
    </>
  );
}