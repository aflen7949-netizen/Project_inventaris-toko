import Penghitung from "@/components/Penghitung";
import Jam from "@/components/Jam";
import UjiDebounce from "@/components/UjiDebounce"; // opsional untuk uji A4

export default function Latihan() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <Penghitung />
      <Penghitung awal={10} langkah={5} />
    </main>
  );
}

export default function HalamanLatihan() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 p-6">
      <section>
        <h1 className="mb-3 text-xl font-bold">Latihan Efek & Jam</h1>
        <Jam />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Uji Debounce</h2>
        <UjiDebounce />
      </section>
    </main>
  );
}