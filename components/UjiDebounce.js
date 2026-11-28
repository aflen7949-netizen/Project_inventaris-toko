"use client";
import { useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";

export default function UjiDebounce() {
  const [kata, setKata] = useState("");
  const tunda = useDebounce(kata, 500);

  return (
    <div className="space-y-2">
      <input
        value={kata}
        onChange={(e) => setKata(e.target.value)}
        placeholder="Ketik cepat di sini..."
        className="rounded border px-3 py-1.5"
      />
      <p>Langsung: {kata}</p>
      <p>Tertunda: {tunda}</p>
    </div>
  );
}
