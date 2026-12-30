/*
  DATA INM (13 Indikator Nasional Mutu, PMK 30/2022).
  Ganti lewat halaman "Input laporan" di Dashboard INM lalu unduh inm.js, atau sunting di sini.

  laporan["2026-09"].isi.J2 = [numerator, denumerator]
  laporan["2026-12"].isi.J4 = [indeks]            (hanya bulan 6 dan 12)
  kepuasan["2026-T3"]       = total nilai dan total unsur terisi dari survei triwulan
  periodeBsc                = triwulan yang dipakai Dashboard BSC untuk J1 dan J4
  tanggalSimulasi           = "hari ini" untuk latihan kunci tanggal 10
*/
window.DATA_INM = {
  "rs": "RSUD \"X\"",
  "label": "Data latihan",
  "catatan": "Data latihan Modul Pertemuan 11 SAR767. RSUD \"X\" adalah rumah sakit fiktif.",
  "ambang": { "hijau": 95, "kuning": 85 },
  "periodeBsc": "2026-T3",
  "tanggalSimulasi": "2026-10-05",
  "indikator": [
    { "no": 1, "kode": "M1", "nama": "Kebersihan tangan", "wilayah": "medis", "polaritas": "besar", "target": 85, "minDenum": 200 },
    { "no": 2, "kode": "M2", "nama": "Penggunaan APD", "wilayah": "medis", "polaritas": "besar", "target": 100 },
    { "no": 3, "kode": "M3", "nama": "Identifikasi pasien", "wilayah": "medis", "polaritas": "besar", "target": 100 },
    { "no": 4, "kode": "M5", "nama": "SC emergensi ≤ 30 menit", "wilayah": "medis", "polaritas": "besar", "target": 80 },
    { "no": 5, "kode": "J1", "nama": "Waktu tunggu rawat jalan", "wilayah": "manajerial", "polaritas": "besar", "target": 80,
      "num": "Pasien rawat jalan dengan waktu tunggu ≤ 60 menit", "denum": "Pasien rawat jalan yang diobservasi", "pj": "Kepala instalasi rawat jalan",
      "catatan": "Dihitung sejak kontak dengan petugas pendaftaran sampai dilayani dokter. Pasien medical check up, poli gigi, dan yang menjalani tindakan sebelumnya dikecualikan." },
    { "no": 6, "kode": "J2", "nama": "Penundaan operasi elektif", "wilayah": "manajerial", "polaritas": "kecil", "target": 5,
      "num": "Pasien yang jadwal operasinya tertunda lebih dari 1 jam", "denum": "Pasien operasi elektif", "pj": "Kepala instalasi bedah sentral",
      "catatan": "Penundaan atas indikasi medis dikecualikan." },
    { "no": 7, "kode": "M6", "nama": "Visite dokter 06.00–14.00", "wilayah": "medis", "polaritas": "besar", "target": 80 },
    { "no": 8, "kode": "M7", "nama": "Lapor hasil kritis ≤ 30 menit", "wilayah": "medis", "polaritas": "besar", "target": 100 },
    { "no": 9, "kode": "M8", "nama": "Kepatuhan Fornas", "wilayah": "medis", "polaritas": "besar", "target": 80 },
    { "no": 10, "kode": "M9", "nama": "Clinical pathway", "wilayah": "medis", "polaritas": "besar", "target": 80 },
    { "no": 11, "kode": "M4", "nama": "Pencegahan risiko jatuh", "wilayah": "medis", "polaritas": "besar", "target": 100 },
    { "no": 12, "kode": "J3", "nama": "Waktu tanggap komplain", "wilayah": "manajerial", "polaritas": "besar", "target": 80,
      "num": "Komplain yang ditanggapi dan ditindaklanjuti sesuai waktu grading", "denum": "Komplain yang disurvei", "pj": "Kepala bagian humas atau unit pengaduan",
      "catatan": "Batas waktu: grading merah 1 × 24 jam, kuning 3 hari, hijau 7 hari. Warna grading berbeda dari warna status." },
    { "no": 13, "kode": "J4", "nama": "Kepuasan pasien", "wilayah": "manajerial", "polaritas": "besar", "target": 76.61, "indeks": true,
      "num": "Tidak ada. Indeks = total nilai ÷ total unsur terisi × 25", "denum": "Tidak ada", "pj": "Kepala bagian humas",
      "catatan": "Disurvei tiap semester dengan sembilan unsur berskala 1–4. Di form laporan hanya muncul pada bulan 6 dan 12." }
  ],
  "kepuasan": { "2026-T3": { "nilai": 8928, "unsur": 2790 } },
  "laporan": {
    "2026-07": { "status": "Terkirim", "isi": { "M1": [208, 255], "M2": [64, 67], "M3": [98, 100], "M5": [6, 8], "J1": [110, 135], "J2": [3, 62], "M6": [132, 200], "M7": [15, 16], "M8": [1460, 1670], "M9": [45, 54], "M4": [48, 50], "J3": [13, 16] }, "analisa": {} },
    "2026-08": { "status": "Terkirim", "isi": { "M1": [203, 253], "M2": [62, 66], "M3": [97, 100], "M5": [7, 9], "J1": [104, 132], "J2": [4, 58], "M6": [126, 200], "M7": [16, 17], "M8": [1455, 1665], "M9": [44, 53], "M4": [47, 50], "J3": [11, 15] }, "analisa": {} },
    "2026-09": { "status": "Belum Terkirim", "isi": { "M1": [201, 252], "M2": [62, 67], "M3": [96, 100], "M5": [5, 7], "J1": [102, 133], "J2": [5, 60], "M6": [122, 200], "M7": [14, 15], "M8": [1435, 1665], "M9": [43, 53], "M4": [46, 50], "J3": [10, 17] },
      "analisa": {
        "J2": { "analisa": "Sebanyak 5 dari 60 operasi elektif (8,33%) tertunda lebih dari 1 jam, di atas batas 5%. Dugaan penyebab: kamar operasi terpakai operasi darurat. Dicek dengan register kamar operasi.",
                "rencana": "Menyediakan satu slot cadangan untuk operasi darurat pada jadwal harian. Penanggung jawab: Kepala Instalasi Bedah Sentral. Mulai 15 Oktober 2026, dievaluasi tiap bulan sampai ≤ 5%." },
        "J3": { "analisa": "Sebanyak 10 dari 17 komplain (58,82%) ditindaklanjuti tepat waktu, di bawah target 80% dan turun dari 73,33% pada Agustus. Dugaan penyebab: komplain lisan terlambat dicatat; dicek dengan buku pengaduan unit.", "rencana": "" }
      } }
  }
};
