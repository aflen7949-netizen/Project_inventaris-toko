import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ambilSesi } from "@/lib/sesi";

async function PenjagaAdmin({ children }) {
  const sesi = await ambilSesi();
  if (!sesi) {
    redirect("/login?ke=/admin");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/admin" className="text-slate-700 hover:text-teal-700">
              Dasbor
            </Link>
            <Link href="/admin/barang" className="text-slate-700 hover:text-teal-700">
              Barang
            </Link>
            <Link href="/admin/transaksi" className="text-slate-700 hover:text-teal-700">
              Transaksi
            </Link>
            <Link href="/admin/laporan" className="text-slate-700 hover:text-teal-700">
              Laporan
            </Link>
            <Link href="/kasir" className="text-slate-500 hover:text-teal-700">
              Kasir
            </Link>
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">{sesi.nama}</span>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Masuk ulang
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}

export default function LayoutAdmin({ children }) {
  return (
    <Suspense fallback={<div className="p-6 text-slate-500">Memeriksa sesi admin...</div>}>
      <PenjagaAdmin>{children}</PenjagaAdmin>
    </Suspense>
  );
}