"use client";
import { useEffect, useState } from "react";

export default function Jam() {
  const [waktu, setWaktu] = useState(null);
  const [aktif, setAktif] = useState(true);

  useEffect(() => {
    const perbarui = () => setWaktu(new Date());
    const awal = setTimeout(perbarui, 0);
    if (!aktif) {
      return () => clearTimeout(awal);
    }

    const timer = setInterval(perbarui, 1000);
    return () => {
      clearTimeout(awal);
      clearInterval(timer);
    };
  }, [aktif]);

  return (
    <div className="flex items-center gap-3 text-sm text-slate-700">
      <span>{waktu ? waktu.toLocaleTimeString("id-ID") : "--:--:--"}</span>
      <button
        type="button"
        onClick={() => setAktif((prev) => !prev)}
        className="rounded border border-slate-300 px-2 py-0.5 text-xs hover:bg-slate-100"
      >
        {aktif ? "Jeda" : "Lanjut"}
      </button>
    </div>
  );
}
