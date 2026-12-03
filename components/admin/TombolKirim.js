"use client";
import { useFormStatus } from "react-dom";
import Tombol from "../Tombol";

/** Tombol submit yang tahu form-nya sedang dikirim. HARUS berada di dalam <form>. */
export default function TombolKirim({
  children,
  teksProses = "Menyimpan...",
  varian = "utama",
}) {
  const { pending } = useFormStatus();
  return (
    <Tombol
      type="submit"
      varian={varian}
      disabled={pending}
      aria-disabled={pending}
    >
      {pending ? teksProses : children}
    </Tombol>
  );
}