# Dashboard BSC dan INM Rumah Sakit

Dashboard evaluasi kinerja rumah sakit dengan Balanced Scorecard (BSC) dan 13 Indikator Nasional Mutu (INM) untuk mata kuliah Evaluasi Kinerja Rumah Sakit (SAR767), Universitas Borneo Lestari.

Situs ini statis: HTML, CSS, dan JavaScript tanpa proses build. Klik dua kali `index.html` untuk membukanya di komputer.

## Isi

Tombol di kanan atas memilih dashboard. Menu di sebelah logo berubah mengikuti pilihan itu.

| Dashboard BSC | Dashboard INM |
|---|---|
| Ringkasan | Ringkasan |
| Peta strategi | 13 indikator |
| Capaian KPI | Wilayah manajerial (J1–J4) |
| Pohon KPI | Tren bulanan |
| Inisiatif | Analisa dan tindak lanjut |
| Kalkulator | Input laporan (latihan alur SIMAR) |
| Ubah data | Rekap bulanan dan triwulan |

Aplikasi ini untuk latihan dan bukan SIMAR Kemenkes.

## Push ke GitHub

Buat repositori kosong di GitHub, lalu jalankan dari dalam folder ini:

```bash
git init
git add .
git commit -m "Dashboard BSC rumah sakit"
git branch -M main
git remote add origin https://github.com/NAMA-AKUN/NAMA-REPO.git
git push -u origin main
```

## Deploy ke Netlify

1. Di Netlify, buat situs baru dengan mengimpor proyek dari GitHub.
2. Pilih repositori ini.
3. Biarkan build command kosong dan publish directory `.` (sudah diatur di `netlify.toml`).
4. Klik deploy. Setiap push ke `main` memperbarui situs.

## Mengganti data

Data BSC ada di `data/data.js`, data INM ada di `data/inm.js`.

1. Buka halaman **Ubah data**, isi data RS, lalu klik **Unduh data.js**.
2. Timpa `data/data.js` dengan file unduhan.
3. Untuk INM, isi **Input laporan**, simpan, klik **Unduh inm.js**, lalu timpa `data/inm.js`.
4. Commit dan push.

Perubahan di halaman itu hanya tersimpan di browser Anda sampai `data.js` di-push. Panah peta strategi dan pohon KPI disunting langsung di `data/data.js`.

Repositori dan situs publik bisa dibaca siapa saja. Jangan memasukkan data pasien, nama karyawan, atau data internal RS yang belum boleh dibuka.

## Kalkulator

Halaman **Kalkulator** di Dashboard BSC menghitung KPI dari angka mentah dan menyimpan hasilnya otomatis sebagai draf di browser.

- KPI BSC masuk ke **Ubah data** (`data/data.js`). Angka mentahnya disimpan di isian `mentah`.
- Waktu tunggu rawat jalan masuk ke **Input laporan** dan **Rekap** INM pada bulan yang dipilih. Kepuasan pasien masuk ke Rekap triwulan. Keduanya ada di `data/inm.js`.
- Bulan yang sudah terkunci tidak bisa diubah dari Kalkulator.

## Angka yang dipakai bersama

Kepuasan pasien (C1) dan waktu tunggu rawat jalan (C2) di BSC diambil dari INM J4 dan J1 lewat isian `dariInm` di `data/data.js`. Triwulan yang dipakai diatur lewat `periodeBsc` di `data/inm.js`.

Pada data contoh, dua KPI itu memakai Triwulan III 2026 sedangkan KPI lain memakai tahun 2025. Samakan periodenya saat memasang data RS studi kasus.

## Cara menilai

| Jenis KPI | Capaian |
|---|---|
| Makin besar makin baik | realisasi ÷ target × 100% |
| Makin kecil makin baik | 100% − (kelebihan ÷ target × 100%) |
| Di dalam rentang | 100% di dalam rentang; di luar itu memakai rumus batas terdekat |

- Capaian dibatasi 0–120%.
- Hijau ≥ 95%, kuning 85% sampai < 95%, merah < 85%.
- Skor perspektif adalah rata-rata capaian KPI-nya. Skor total adalah rata-rata keempat perspektif.
- KPI tanpa data dan KPI pendukung tidak masuk skor.

Sumber: Modul Pertemuan 6 SAR767, h.5–6.

BSC membulatkan setiap langkah ke satu desimal seperti contoh Modul Pertemuan 6. INM dihitung tanpa pembulatan antarlangkah sesuai Modul Pertemuan 11 h.7. Angka triwulan INM adalah jumlah numerator dibagi jumlah denumerator.

Laporan INM terkunci setelah tanggal 10 bulan berikutnya. Untuk latihan, tanggal hari ini diatur di halaman Input laporan.

## Asal data contoh

RSUD "X" adalah rumah sakit fiktif dari modul. Bagian berikut bukan dari modul dan perlu ditinjau kelompok:

- panah cakupan pelatihan ke periode penagihan piutang;
- cabang biaya operasional pada pohon POBO;
- inisiatif untuk waktu tunggu rawat jalan;
- label lead/lag selain POBO, IKM, pelatihan, RME, dan turnover.

CRR belum punya realisasi karena modul tidak memuat angkanya. Definisi CRR berbeda antar-RS, jadi rumus dan targetnya perlu disesuaikan. CRR tidak masuk skor.

TOI dan BTO berasal dari data triwulan III, sedangkan KPI lain data tahun 2025. Karena itu keduanya tidak masuk skor.

## Uji rumus

```bash
node --test tests/hitung.test.js
```

Pengujian mencocokkan hasil hitung dengan contoh dan kunci jawaban modul.
