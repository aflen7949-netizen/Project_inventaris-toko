export const PILIHAN_URUT = {
  "nama-naik": { label: "Nama (A–Z)", kunci: "nama", arah: "naik" },
  "nama-turun": { label: "Nama (Z–A)", kunci: "nama", arah: "turun" },
  "harga-naik": { label: "Harga termurah", kunci: "harga", arah: "naik" },
  "harga-turun": { label: "Harga termahal", kunci: "harga", arah: "turun" },
  "stok-naik": { label: "Stok paling sedikit", kunci: "stok", arah: "naik" },
  "stok-turun": { label: "Stok paling banyak", kunci: "stok", arah: "turun" },
};

/**
 * Periksa dan ubah nilai id menjadi bilangan bulat positif.
 * @param {string|number} nilai Nilai id yang diperiksa
 * @returns {number|null} Angka id valid atau null jika tidak sah
 */
export function idSah(nilai) {
  const n = Number(nilai);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

/**
 * Terapkan filter kata kunci dan kategori pada daftar barang.
 * @param {Array<object>} daftar Daftar barang
 * @param {{ kata?: string, kategori?: string }} filter Kriteria filter pencarian dan kategori
 * @returns {Array<object>} Daftar barang yang lolos filter
 */
export function filterBarang(daftar, { kata = "", kategori = "" }) {
  const k = kata.trim().toLowerCase();
  return daftar.filter((b) => {
    if (kategori && b.kategori !== kategori) return false;
    if (!k) return true;
    return b.nama.toLowerCase().includes(k) || b.kode.toLowerCase().includes(k);
  });
}

/**
 * Urutkan daftar barang berdasarkan kunci pilihan pengurutan.
 * @param {Array<object>} daftar Daftar barang
 * @param {string} [pilihan] Kunci pilihan pada `PILIHAN_URUT`
 * @returns {Array<object>} Salinan daftar barang yang sudah terurut
 */
export function urutkanBarang(daftar, pilihan = "nama-naik") {
  const cfg = PILIHAN_URUT[pilihan] ?? PILIHAN_URUT["nama-naik"];
  const salinan = [...daftar];
  const { kunci, arah } = cfg;
  const faktor = arah === "naik" ? 1 : -1;

  salinan.sort((a, b) => {
    if (typeof a[kunci] === "string") {
      return a[kunci].localeCompare(b[kunci], "id") * faktor;
    }
    return (a[kunci] - b[kunci]) * faktor;
  });

  return salinan;
}

/**
 * Potong daftar item sesuai nomor halaman dan jumlah item per halaman.
 * @param {Array<object>} daftar Daftar item yang sudah difilter dan diurutkan
 * @param {number} [halaman] Nomor halaman aktif (mulai dari 1)
 * @param {number} [perHalaman] Jumlah item per halaman
 * @returns {{ data: Array<object>, halaman: number, totalHalaman: number, total: number }} Hasil paginasi
 */
export function paginasi(daftar, halaman = 1, perHalaman = 5) {
  const total = daftar.length;
  const totalHalaman = Math.max(1, Math.ceil(total / perHalaman));
  const halamanAman = Math.min(Math.max(1, halaman), totalHalaman);
  const mulai = (halamanAman - 1) * perHalaman;
  return {
    data: daftar.slice(mulai, mulai + perHalaman),
    halaman: halamanAman,
    totalHalaman,
    total,
  };
}

/**
 * Jalankan alur lengkap filter, pengurutan, dan paginasi pada daftar barang.
 * @param {Array<object>} daftar Daftar barang
 * @param {{ kata?: string, kategori?: string, urut?: string, halaman?: number, perHalaman?: number }} [kueri] Parameter kueri
 * @returns {{ data: Array<object>, halaman: number, totalHalaman: number, total: number }} Hasil akhir kueri
 */
export function terapkanKueri(daftar, kueri = {}) {
  const disaring = filterBarang(daftar, kueri);
  const diurut = urutkanBarang(disaring, kueri.urut);
  return paginasi(diurut, kueri.halaman, kueri.perHalaman);
}