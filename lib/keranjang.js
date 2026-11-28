// lib/keranjang.js
// Logika keranjang kasir: reducer dan perhitungan (fungsi murni).

/** Diskon bertingkat berdasarkan subtotal. Urut dari ambang terbesar. */
export const TINGKAT_DISKON = [
  { minimal: 200000, persen: 15 },
  { minimal: 100000, persen: 10 },
  { minimal: 50000, persen: 5 },
];

export const KERANJANG_AWAL = { item: [] };

/**
 * Reducer keranjang. Setiap aksi mengembalikan state baru (tidak mengubah state lama).
 * Aksi: tambah `{ barang }` | ubahJumlah `{ id, jumlah }` | hapus `{ id }` | kosongkan.
 * @param {{ item: Array<object> }} state State keranjang saat ini
 * @param {{ type: string, barang?: object, id?: number|string, jumlah?: number }} aksi Aksi perubahan keranjang
 * @returns {{ item: Array<object> }} State keranjang baru
 */
export function keranjangReducer(state, aksi) {
  switch (aksi.type) {
    case "tambah": {
      const { barang } = aksi;
      if (barang.stok <= 0) return state; // stok habis: abaikan
      const ada = state.item.find((i) => i.id === barang.id);
      if (ada) {
        if (ada.jumlah >= barang.stok) return state; // sudah mencapai stok
        return {
          ...state,
          item: state.item.map((i) => (i.id === barang.id ? { ...i, jumlah: i.jumlah + 1 } : i)),
        };
      }
      const { id, kode, nama, harga, stok, satuan } = barang;
      return {
        ...state,
        item: [...state.item, { id, kode, nama, harga, stok, satuan, jumlah: 1 }],
      };
    }

    case "ubahJumlah": {
      const jumlah = Math.floor(Number(aksi.jumlah));
      if (!Number.isFinite(jumlah) || jumlah <= 0) {
        return { ...state, item: state.item.filter((i) => i.id !== aksi.id) };
      }
      return {
        ...state,
        item: state.item.map((i) => (i.id === aksi.id ? { ...i, jumlah: Math.min(jumlah, i.stok) } : i)),
      };
    }

    case "hapus":
      return { ...state, item: state.item.filter((i) => i.id !== aksi.id) };

    case "kosongkan":
      return KERANJANG_AWAL;

    default:
      throw new Error(`Aksi tidak dikenal: ${aksi.type}`);
  }
}

/**
 * Persen diskon untuk subtotal tertentu (0 jika di bawah ambang terendah).
 * @param {number} subtotal Subtotal belanja
 * @returns {number} Persentase diskon
 */
export function persenDiskon(subtotal) {
  return TINGKAT_DISKON.find((t) => subtotal >= t.minimal)?.persen ?? 0;
}

/**
 * Ringkasan belanja: jumlah unit, subtotal, diskon, dan total (dibulatkan ke rupiah).
 * @param {Array<{ harga: number, jumlah: number }>} item Daftar item di keranjang
 * @returns {{ jumlahUnit: number, subtotal: number, persen: number, diskon: number, total: number }} Ringkasan belanja
 */
export function hitungRingkasan(item) {
  const jumlahUnit = item.reduce((t, i) => t + i.jumlah, 0);
  const subtotal = item.reduce((t, i) => t + i.harga * i.jumlah, 0);
  const persen = persenDiskon(subtotal);
  const diskon = Math.round((subtotal * persen) / 100);
  return { jumlahUnit, subtotal, persen, diskon, total: subtotal - diskon };
}

/**
 * Kurangi stok barang sesuai isi keranjang. Mengembalikan array baru.
 * @param {Array<object>} daftar Daftar barang
 * @param {Array<{ id: number|string, jumlah: number }>} item Daftar item yang dibeli
 * @returns {Array<object>} Daftar barang dengan stok terbaru
 */
export function kurangiStok(daftar, item) {
  return daftar.map((b) => {
    const dibeli = item.find((i) => i.id === b.id);
    return dibeli ? { ...b, stok: b.stok - dibeli.jumlah } : b;
  });
}

/**
 * Berapa lagi belanja untuk naik ke tingkat diskon berikutnya; null jika sudah di tingkat tertinggi.
 * @param {number} subtotal Subtotal belanja saat ini
 * @returns {{ kurang: number, persen: number }|null} Informasi tingkat diskon berikutnya atau null
 */
export function menujuDiskonBerikutnya(subtotal) {
  const berikut = [...TINGKAT_DISKON].reverse().find((t) => subtotal < t.minimal);
  return berikut ? { kurang: berikut.minimal - subtotal, persen: berikut.persen } : null;
}
