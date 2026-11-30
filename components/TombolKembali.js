"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function TombolKembali() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center gap-1 text-sm text-teal-700 hover:underline"
    >
      <ArrowLeft size={16} aria-hidden="true" /> Kembali
    </button>
  );
}