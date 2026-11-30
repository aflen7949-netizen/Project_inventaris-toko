import Link from "next/link";

export default function BarangLayout({ children }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-sm">
        <span className="font-semibold uppercase tracking-wider text-slate-500">
          Inventaris
        </span>
        <nav className="flex gap-4 font-medium text-teal-700">
          <Link href="/barang" className="hover:underline">
            Semua barang
          </Link>
          <Link href="/barang#form-tambah" className="hover:underline">
            Tambah barang
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}