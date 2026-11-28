"use client";

import LabelStok from "@/components/LabelStok";
import { formatRupiah } from "@/lib/format";

/**
 * Tabel daftar barang dengan tombol cepat tambah/kurang stok (+ / -).
 * @param {object} props Properti komponen
 * @param {Array<object>} props.daftar Daftar barang yang ditampilkan
 * @param {(id: number, stokBaru: number) => void} props.onUbahStok Handler saat stok diubah
 * @param {(item: object) => void} [props.onEdit] Handler edit barang (opsional)
 * @param {(id: number) => void} [props.onHapus] Handler hapus barang (opsional)
 */
export default function TabelBarang({ daftar = [], onUbahStok, onEdit, onHapus }) {
  if (!daftar || daftar.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-slate-500">
        Tidak ada data barang.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-700">
          <tr>
            <th className="py-2.5 pl-4 pr-3">Kode</th>
            <th className="px-3 py-2.5">Nama</th>
            <th className="px-3 py-2.5">Kategori</th>
            <th className="px-3 py-2.5 text-right">Harga</th>
            <th className="px-3 py-2.5">Stok</th>
            {(onEdit || onHapus) && <th className="py-2.5 pl-3 pr-4 text-right">Aksi</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {daftar.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/60">
              <td className="py-2.5 pl-4 pr-3 font-mono text-xs text-slate-600">{item.kode}</td>
              <td className="px-3 py-2.5 font-medium text-slate-900">{item.nama}</td>
              <td className="px-3 py-2.5 text-slate-600">{item.kategori}</td>
              <td className="px-3 py-2.5 text-right font-medium text-slate-900">{formatRupiah(item.harga)}</td>
              <td className="px-3 py-2.5">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUbahStok?.(item.id, item.stok - 1)}
                    disabled={item.stok <= 0}
                    aria-label={`Kurangi stok ${item.nama}`}
                    className="h-6 w-6 rounded border border-slate-300 text-sm font-medium hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    -
                  </button>

                  <LabelStok stok={item.stok} />

                  <button
                    type="button"
                    onClick={() => onUbahStok?.(item.id, item.stok + 1)}
                    aria-label={`Tambah stok ${item.nama}`}
                    className="h-6 w-6 rounded border border-slate-300 text-sm font-medium hover:bg-slate-100"
                  >
                    +
                  </button>
                </div>
              </td>
              {(onEdit || onHapus) && (
                <td className="py-2.5 pl-3 pr-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100"
                      >
                        Edit
                      </button>
                    )}
                    {onHapus && (
                      <button
                        type="button"
                        onClick={() => onHapus(item.id)}
                        className="rounded border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
