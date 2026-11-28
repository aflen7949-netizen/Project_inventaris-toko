/**
 * Pencarian linear pada array dan menghitung jumlah langkah perbandingan.
 * @param {Array<*>} arr Array sumber
 * @param {*} target Nilai yang dicari
 * @returns {{ indeks: number, langkah: number }} Hasil pencarian dan jumlah langkah
 */
export function linearSearch(arr, target) {
  let langkah = 0;
  for (let i = 0; i < arr.length; i++) {
    langkah += 1;
    if (arr[i] === target) {
      return { indeks: i, langkah };
    }
  }
  return { indeks: -1, langkah };
}

/**
 * Pencarian biner pada array terurut menaik dan menghitung jumlah langkah.
 * @param {Array<number>} arr Array angka terurut menaik
 * @param {number} target Nilai yang dicari
 * @returns {{ indeks: number, langkah: number }} Hasil pencarian dan jumlah langkah
 */
export function binarySearch(arr, target) {
  let kiri = 0;
  let kanan = arr.length - 1;
  let langkah = 0;

  while (kiri <= kanan) {
    langkah += 1;
    const tengah = Math.floor((kiri + kanan) / 2);
    if (arr[tengah] === target) {
      return { indeks: tengah, langkah };
    }
    if (arr[tengah] < target) {
      kiri = tengah + 1;
    } else {
      kanan = tengah - 1;
    }
  }

  return { indeks: -1, langkah };
}

/**
 * Bubble sort menaik tanpa mengubah array asli, dengan hitung perbandingan dan early exit.
 * @param {Array<number>} arr Array angka masukan
 * @returns {{ hasil: Array<number>, perbandingan: number }} Array hasil dan jumlah perbandingan
 */
export function bubbleSort(arr) {
  const hasil = [...arr];
  const n = hasil.length;
  let perbandingan = 0;

  for (let i = 0; i < n - 1; i++) {
    let adaTukar = false;
    for (let j = 0; j < n - 1 - i; j++) {
      perbandingan += 1;
      if (hasil[j] > hasil[j + 1]) {
        [hasil[j], hasil[j + 1]] = [hasil[j + 1], hasil[j]];
        adaTukar = true;
      }
    }
    if (!adaTukar) break;
  }

  return { hasil, perbandingan };
}

/**
 * Selection sort menaik tanpa mengubah array asli, dengan hitung perbandingan.
 * @param {Array<number>} arr Array angka masukan
 * @returns {{ hasil: Array<number>, perbandingan: number }} Array hasil dan jumlah perbandingan
 */
export function selectionSort(arr) {
  const hasil = [...arr];
  const n = hasil.length;
  let perbandingan = 0;

  for (let i = 0; i < n - 1; i++) {
    let idxMin = i;
    for (let j = i + 1; j < n; j++) {
      perbandingan += 1;
      if (hasil[j] < hasil[idxMin]) {
        idxMin = j;
      }
    }
    if (idxMin !== i) {
      [hasil[i], hasil[idxMin]] = [hasil[idxMin], hasil[i]];
    }
  }

  return { hasil, perbandingan };
}

/**
 * Insertion sort menaik tanpa mengubah array asli, dengan hitung perbandingan.
 * @param {Array<number>} arr Array angka masukan
 * @returns {{ hasil: Array<number>, perbandingan: number }} Array hasil dan jumlah perbandingan
 */
export function insertionSort(arr) {
  const hasil = [...arr];
  let perbandingan = 0;

  for (let i = 1; i < hasil.length; i++) {
    const kunci = hasil[i];
    let j = i - 1;
    while (j >= 0) {
      perbandingan += 1;
      if (hasil[j] > kunci) {
        hasil[j + 1] = hasil[j];
        j -= 1;
      } else {
        break;
      }
    }
    hasil[j + 1] = kunci;
  }

  return { hasil, perbandingan };
}

/**
 * Urutkan array objek secara stabil berdasarkan kolom angka tertentu.
 * @param {Array<object>} data Array objek sumber
 * @param {string} kolom Nama properti angka yang diurutkan
 * @returns {Array<object>} Salinan array objek yang sudah terurut stabil
 */
export function urutkanBerdasarkan(data, kolom) {
  return data
    .map((item, indeksAsli) => ({ item, indeksAsli }))
    .sort((a, b) => {
      const selisih = Number(a.item[kolom]) - Number(b.item[kolom]);
      if (selisih !== 0) return selisih;
      return a.indeksAsli - b.indeksAsli;
    })
    .map(({ item }) => item);
}
