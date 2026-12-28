# Dashboard BSC Rumah Sakit

Dashboard evaluasi kinerja rumah sakit dengan Balanced Scorecard untuk mata kuliah Evaluasi Kinerja Rumah Sakit (SAR767), Universitas Borneo Lestari.

Situs ini statis: HTML, CSS, dan JavaScript tanpa proses build. Klik dua kali `index.html` untuk membukanya di komputer.

## Isi

| Halaman | Kegunaan |
|---|---|
| Ringkasan | Skor total, peta strategi interaktif, dan KPI yang belum memenuhi standar |
| Capaian KPI | Target, realisasi, capaian, warna, status standar, dan lead/lag tiap perspektif |
| Pohon KPI | KPI dipecah sampai unit penanggung jawab |
| Inisiatif | Program perbaikan untuk KPI kuning dan merah |
| Kalkulator | Hitung BOR, AvLOS, TOI, BTO, IKM, waktu tunggu, turnover, pelatihan, dan POBO |
| Ubah data | Ganti data dan unduh `data.js` |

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

Semua isi ada di `data/data.js`.

1. Buka halaman **Ubah data**, isi data RS, lalu klik **Unduh data.js**.
2. Timpa `data/data.js` dengan file unduhan.
3. Commit dan push.

Perubahan di halaman itu hanya tersimpan di browser Anda sampai `data.js` di-push. Panah peta strategi dan pohon KPI disunting langsung di `data/data.js`.

Repositori dan situs publik bisa dibaca siapa saja. Jangan memasukkan data pasien, nama karyawan, atau data internal RS yang belum boleh dibuka.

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

## Asal data contoh

RSUD "X" adalah rumah sakit fiktif dari modul. Bagian berikut bukan dari modul dan perlu ditinjau kelompok:

- panah cakupan pelatihan ke lama penagihan piutang;
- cabang biaya operasional pada pohon POBO;
- inisiatif untuk waktu tunggu rawat jalan;
- label lead/lag selain POBO, IKM, pelatihan, RME, dan turnover;
- rumus lama penagihan piutang.

TOI dan BTO berasal dari data triwulan III, sedangkan KPI lain data tahun 2025. Karena itu keduanya tidak masuk skor.

## Uji rumus

```bash
node --test tests/hitung.test.js
```

Pengujian mencocokkan hasil hitung dengan contoh dan kunci jawaban modul.
