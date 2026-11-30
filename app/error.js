"use client";
import { useEffect } from "react";

export default function GalatHalaman({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="space-y-3 rounded-xl border border-red-300 bg-red-50 p-6 text-red-800">
      <h1 className="text-lg font-bold">Terjadi kesalahan</h1>
      <p>Halaman ini gagal ditampilkan. Coba lagi, atau kembali beberapa saat lagi.</p>
      <button
        onClick={() => reset()}
        className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white"
      >
        Coba lagi
      </button>
    </div>
  );
}