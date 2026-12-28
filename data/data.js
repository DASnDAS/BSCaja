window.DATA_BSC = {
  "rs": {
    "nama": "RSUD \"X\"",
    "periode": "Tahun 2025",
    "kelompok": "",
    "catatan": "Data contoh dari modul SAR767. RSUD \"X\" adalah rumah sakit fiktif, bukan RS objek studi."
  },
  "ambang": {
    "hijau": 95,
    "kuning": 85
  },
  "perspektif": [
    {
      "id": "K",
      "nama": "Keuangan",
      "tanya": "Bagaimana kinerja finansial RS harus terlihat oleh pemilik?"
    },
    {
      "id": "C",
      "nama": "Pelanggan",
      "tanya": "Bagaimana RS harus terlihat di mata pasien dan pihak yang dilayaninya?"
    },
    {
      "id": "I",
      "nama": "Proses internal",
      "tanya": "Proses apa yang harus RS jalankan dengan sangat baik?"
    },
    {
      "id": "L",
      "nama": "Pembelajaran & pertumbuhan",
      "tanya": "Bagaimana RS menjaga kemampuannya untuk terus berubah dan berkembang?"
    }
  ],
  "kpi": [
    {
      "kode": "K1",
      "perspektif": "K",
      "sasaran": "Keuangan mandiri",
      "nama": "POBO",
      "jenis": "besar",
      "target": 80,
      "min": null,
      "max": null,
      "realisasi": 76,
      "satuan": "%",
      "skor": true,
      "peran": "lag",
      "rumus": "Pendapatan operasional ÷ biaya operasional × 100%",
      "acuan": "Target contoh Modul P6 h.3; sesuaikan dengan target RBA",
      "sumber": "Bidang Keuangan",
      "periode": ""
    },
    {
      "kode": "K2",
      "perspektif": "K",
      "sasaran": "Piutang cepat tertagih",
      "nama": "Lama penagihan piutang",
      "jenis": "kecil",
      "target": 60,
      "min": null,
      "max": null,
      "realisasi": 66,
      "satuan": "hari",
      "skor": true,
      "peran": "lag",
      "rumus": "Rata-rata hari dari penagihan sampai piutang dibayar",
      "acuan": "Target contoh Modul P6 h.3",
      "sumber": "Keuangan dan Casemix",
      "periode": ""
    },
    {
      "kode": "C1",
      "perspektif": "C",
      "sasaran": "Pasien puas",
      "nama": "Kepuasan pasien (IKM)",
      "jenis": "besar",
      "target": 76.61,
      "min": null,
      "max": null,
      "realisasi": 79.2,
      "satuan": "",
      "skor": true,
      "peran": "lag",
      "rumus": "Rata-rata nilai 9 unsur layanan (skala 1–4) × 25",
      "acuan": "INM, PMK No. 30 Tahun 2022 (Modul P4 h.3)",
      "sumber": "Survei kepuasan, Komite Mutu",
      "periode": ""
    },
    {
      "kode": "C2",
      "perspektif": "C",
      "sasaran": "Layanan tepat waktu",
      "nama": "Kepatuhan waktu tunggu rawat jalan",
      "jenis": "besar",
      "target": 80,
      "min": null,
      "max": null,
      "realisasi": 72,
      "satuan": "%",
      "skor": true,
      "peran": "lead",
      "rumus": "Pasien menunggu ≤ 60 menit ÷ pasien diobservasi × 100%",
      "acuan": "INM, PMK No. 30 Tahun 2022 (Modul P4 h.3)",
      "sumber": "Observasi atau SIMRS antrean",
      "periode": ""
    },
    {
      "kode": "I1",
      "perspektif": "I",
      "sasaran": "Tempat tidur terpakai efisien",
      "nama": "BOR",
      "jenis": "rentang",
      "target": null,
      "min": 60,
      "max": 85,
      "realisasi": 88,
      "satuan": "%",
      "skor": true,
      "peran": "lead",
      "rumus": "Hari perawatan ÷ (jumlah TT × hari periode) × 100%",
      "acuan": "Depkes RI 2005 (Modul P4 h.5)",
      "sumber": "Sensus harian rawat inap",
      "periode": ""
    },
    {
      "kode": "I2",
      "perspektif": "I",
      "sasaran": "Lama rawat wajar",
      "nama": "AvLOS",
      "jenis": "rentang",
      "target": null,
      "min": 6,
      "max": 9,
      "realisasi": 7.4,
      "satuan": "hari",
      "skor": true,
      "peran": "lead",
      "rumus": "Jumlah lama dirawat ÷ pasien keluar (hidup + mati)",
      "acuan": "Depkes RI 2005 (Modul P4 h.5)",
      "sumber": "Sensus harian rawat inap",
      "periode": ""
    },
    {
      "kode": "I3",
      "perspektif": "I",
      "sasaran": "Tempat tidur terpakai efisien",
      "nama": "TOI",
      "jenis": "rentang",
      "target": null,
      "min": 1,
      "max": 3,
      "realisasi": 1.53,
      "satuan": "hari",
      "skor": false,
      "peran": "lead",
      "rumus": "((jumlah TT × hari periode) − hari perawatan) ÷ pasien keluar",
      "acuan": "Depkes RI 2005 (Modul P4 h.5)",
      "sumber": "Sensus harian rawat inap",
      "periode": "Triwulan III"
    },
    {
      "kode": "I4",
      "perspektif": "I",
      "sasaran": "Tempat tidur terpakai efisien",
      "nama": "BTO",
      "jenis": "rentang",
      "target": null,
      "min": 40,
      "max": 50,
      "realisasi": 59.5,
      "satuan": "kali/tahun",
      "skor": false,
      "peran": "lead",
      "rumus": "Pasien keluar (hidup + mati) ÷ jumlah TT",
      "acuan": "Depkes RI 2005 (Modul P4 h.5)",
      "sumber": "Sensus harian rawat inap",
      "periode": "Triwulan III, disetarakan setahun"
    },
    {
      "kode": "L1",
      "perspektif": "L",
      "sasaran": "SDM kompeten",
      "nama": "Cakupan pelatihan ≥ 20 jam",
      "jenis": "besar",
      "target": 60,
      "min": null,
      "max": null,
      "realisasi": 52.3,
      "satuan": "%",
      "skor": true,
      "peran": "lead",
      "rumus": "Karyawan dengan pelatihan ≥ 20 jam ÷ total karyawan × 100%",
      "acuan": "SPM RS, Kepmenkes No. 129/2008 (Modul P5 h.4)",
      "sumber": "Rekap Diklat",
      "periode": ""
    },
    {
      "kode": "L2",
      "perspektif": "L",
      "sasaran": "SDM betah",
      "nama": "Turnover karyawan",
      "jenis": "rentang",
      "target": null,
      "min": 5,
      "max": 10,
      "realisasi": 12.1,
      "satuan": "%",
      "skor": true,
      "peran": "lead",
      "rumus": "Karyawan keluar ÷ rata-rata jumlah karyawan × 100%",
      "acuan": "Gillies, 1994 (Modul P5 h.5)",
      "sumber": "Data kepegawaian SDM",
      "periode": ""
    },
    {
      "kode": "L3",
      "perspektif": "L",
      "sasaran": "SDM kompeten",
      "nama": "Rata-rata jam pelatihan",
      "jenis": "besar",
      "target": 20,
      "min": null,
      "max": null,
      "realisasi": 14,
      "satuan": "jam/orang",
      "skor": false,
      "peran": "lead",
      "rumus": "Total jam pelatihan ÷ jumlah karyawan",
      "acuan": "Modul P5 h.6; target akhir ditetapkan RS",
      "sumber": "Rekap Diklat",
      "periode": ""
    },
    {
      "kode": "L4",
      "perspektif": "L",
      "sasaran": "Sistem informasi andal",
      "nama": "Unit layanan memakai RME",
      "jenis": "besar",
      "target": 100,
      "min": null,
      "max": null,
      "realisasi": null,
      "satuan": "%",
      "skor": false,
      "peran": "lead",
      "rumus": "Unit yang memakai RME ÷ seluruh unit layanan × 100%",
      "acuan": "PMK No. 24 Tahun 2022 (Modul P5 h.5)",
      "sumber": "Instalasi SIMRS dan Rekam Medis",
      "periode": ""
    }
  ],
  "panah": [
    {
      "dari": "L1",
      "ke": "I2",
      "alasan": "Karyawan yang terlatih menangani pasien dengan tepat, sehingga lama rawat wajar."
    },
    {
      "dari": "I2",
      "ke": "C1",
      "alasan": "Lama rawat yang wajar membuat pasien puas."
    },
    {
      "dari": "C1",
      "ke": "K1",
      "alasan": "Pasien yang puas kembali berobat, pendapatan naik, dan POBO membaik."
    },
    {
      "dari": "L2",
      "ke": "I1",
      "alasan": "Petugas berpengalaman yang bertahan mengelola tempat tidur dengan efisien."
    },
    {
      "dari": "I1",
      "ke": "C2",
      "alasan": "Tempat tidur yang dikelola efisien membuat pasien tidak lama menunggu."
    },
    {
      "dari": "C2",
      "ke": "K1",
      "alasan": "Layanan tepat waktu membuat pasien kembali, sehingga pendapatan naik."
    },
    {
      "dari": "L1",
      "ke": "K2",
      "alasan": "Petugas yang terlatih melengkapi berkas klaim, sehingga piutang cepat tertagih."
    }
  ],
  "pohon": [
    {
      "nama": "POBO membaik",
      "unit": "Direksi dan Bidang Keuangan",
      "rumus": "pendapatan operasional ÷ biaya operasional",
      "anak": [
        {
          "nama": "Pendapatan operasional meningkat",
          "unit": "Bidang Keuangan",
          "rumus": "rawat jalan + rawat inap",
          "anak": [
            {
              "nama": "Pendapatan rawat jalan meningkat",
              "unit": "Instalasi Rawat Jalan",
              "rumus": "kunjungan × tarif",
              "anak": [
                {
                  "nama": "Jumlah kunjungan",
                  "unit": "Instalasi Rawat Jalan, Pemasaran"
                },
                {
                  "nama": "Tarif dan klaim lancar",
                  "unit": "Keuangan, Casemix"
                }
              ]
            },
            {
              "nama": "Pendapatan rawat inap meningkat",
              "unit": "Instalasi Rawat Inap",
              "rumus": "hari rawat × tarif",
              "anak": [
                {
                  "nama": "Hari rawat sesuai standar",
                  "unit": "Instalasi Rawat Inap"
                },
                {
                  "nama": "Klaim terbayar tanpa pending",
                  "unit": "Casemix, Rekam Medis"
                }
              ]
            }
          ]
        },
        {
          "nama": "Biaya operasional terkendali",
          "unit": "Bidang Keuangan",
          "rumus": "pegawai + obat dan bahan + biaya lain",
          "anak": [
            {
              "nama": "Biaya pegawai",
              "unit": "Bagian SDM"
            },
            {
              "nama": "Obat dan bahan medis habis pakai",
              "unit": "Instalasi Farmasi"
            },
            {
              "nama": "Biaya umum dan pemeliharaan",
              "unit": "Bagian Umum"
            }
          ]
        }
      ]
    },
    {
      "nama": "BOR 60–85%",
      "unit": "Bidang Pelayanan",
      "rumus": "hari rawat ÷ (jumlah TT × jumlah hari) × 100%",
      "anak": [
        {
          "nama": "Hari rawat",
          "unit": "Instalasi Rawat Inap"
        },
        {
          "nama": "Kapasitas tempat tidur (TT siap pakai × jumlah hari)",
          "unit": "Bidang Pelayanan"
        }
      ]
    }
  ],
  "inisiatif": [
    {
      "kpi": "L2",
      "penyebab": "Beban kerja rawat inap tinggi dan jenjang karier belum jelas",
      "program": "Program retensi dan analisis beban kerja",
      "referensi": "",
      "pj": "Bagian SDM",
      "waktu": "60 hari kerja"
    },
    {
      "kpi": "L1",
      "penyebab": "Anggaran diklat habis untuk orientasi karyawan baru",
      "program": "Pelatihan internal dan e-learning terjadwal",
      "referensi": "",
      "pj": "Instalasi Diklat",
      "waktu": "90 hari kerja"
    },
    {
      "kpi": "K2",
      "penyebab": "Berkas klaim BPJS sering belum lengkap",
      "program": "Cek kelengkapan berkas sebelum klaim diajukan",
      "referensi": "",
      "pj": "Keuangan dan Casemix",
      "waktu": "20 hari kerja"
    },
    {
      "kpi": "C2",
      "penyebab": "Alur pendaftaran panjang dan jam mulai praktik dokter mundur (dugaan)",
      "program": "Pendaftaran daring dan pemantauan jam mulai praktik dokter",
      "referensi": "",
      "pj": "Instalasi Rawat Jalan",
      "waktu": "60 hari kerja"
    }
  ]
};
