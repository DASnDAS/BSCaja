// Jalankan: node --test tests/hitung.test.js
// Mencocokkan mesin hitung dengan contoh dan kunci jawaban Modul Pertemuan 6.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const H = require("../assets/hitung.js");

const ambang = { hijau: 95, kuning: 85 };
const besar = (target, realisasi) => ({ jenis: "besar", target, realisasi });
const kecil = (target, realisasi) => ({ jenis: "kecil", target, realisasi });
const rentang = (min, max, realisasi) => ({ jenis: "rentang", min, max, realisasi });

test('RSUD "X": capaian dan skor sama dengan modul h.6', () => {
  const kpi = [
    ["K", besar(80, 76), 95.0], ["K", kecil(60, 66), 90.0],
    ["C", besar(76.61, 79.2), 103.4], ["C", besar(80, 72), 90.0],
    ["I", rentang(60, 85, 88), 96.5], ["I", rentang(6, 9, 7.4), 100],
    ["L", besar(60, 52.3), 87.2], ["L", rentang(5, 10, 12.1), 79.0],
  ];
  kpi.forEach(([, k, c]) => assert.equal(H.capaian(k), c));
  const n = H.nilai({
    ambang,
    perspektif: ["K", "C", "I", "L"].map((id) => ({ id })),
    kpi: kpi.map(([perspektif, k]) => ({ ...k, perspektif, skor: true })),
  });
  assert.deepEqual(n.perspektif.map((p) => p.skor), [92.5, 96.7, 98.3, 83.1]);
  assert.deepEqual(n.perspektif.map((p) => p.warna), ["kuning", "hijau", "hijau", "merah"]);
  assert.equal(n.total, 92.7);
  assert.equal(n.warna, "kuning");
});

test('RS "Y": sama dengan kunci h.11', () => {
  const n = H.nilai({
    ambang,
    perspektif: ["K", "C", "I", "L"].map((id) => ({ id })),
    kpi: [besar(80, 84), besar(76.61, 74.5), rentang(6, 9, 10.2), rentang(5, 10, 6.9)]
      .map((k, i) => ({ ...k, perspektif: "KCIL"[i], skor: true })),
  });
  assert.deepEqual(n.kpi.map((k) => k.capaian), [105, 97.2, 86.7, 100]);
  assert.equal(n.total, 97.2);
});

test("Uji Mandiri dan cek pemahaman", () => {
  assert.equal(H.capaian(kecil(5, 6)), 80);
  assert.equal(H.capaian(rentang(60, 85, 72)), 100);
  assert.equal(H.capaian(besar(85, 80)), 94.1);
});

test("batas 0–120%, data kosong, dan target nol", () => {
  assert.equal(H.capaian(besar(10, 100)), 120);
  assert.equal(H.capaian(kecil(10, 100)), 0);
  assert.equal(H.capaian(rentang(60, 85, 30)), 50);
  assert.equal(H.capaian(besar(100, null)), null);
  assert.equal(H.capaian(kecil(0, 0)), 100);
  assert.equal(H.capaian(kecil(0, 2)), 0);
});

test("hijau belum tentu memenuhi standar", () => {
  assert.equal(H.warna(H.capaian(besar(80, 76)), ambang), "hijau");
  assert.equal(H.memenuhi(besar(80, 76)), false);
});

test("data.js: kode unik dan semua rujukan ada", () => {
  const window = {};
  new Function("window", fs.readFileSync(path.join(__dirname, "../data/data.js"), "utf8"))(window);
  const d = window.DATA_BSC;
  const kode = new Set(d.kpi.map((k) => k.kode));
  assert.equal(kode.size, d.kpi.length);
  d.panah.forEach((p) => assert.ok(kode.has(p.dari) && kode.has(p.ke), `panah ${p.dari} ke ${p.ke}`));
  d.inisiatif.forEach((i) => assert.ok(kode.has(i.kpi), `inisiatif ${i.kpi}`));
  d.kpi.forEach((k) => assert.ok(d.perspektif.some((p) => p.id === k.perspektif), k.kode));
});

/* ---------- INM: Modul Pertemuan 11 ---------- */
const INM = (() => { const window = {}; new Function("window", fs.readFileSync(path.join(__dirname, "../data/inm.js"), "utf8"))(window); return window.DATA_INM; })();
const r2 = (x) => Math.round(x * 100) / 100;
// Kunci Lampiran 2 h.16: [September, Triwulan III, memenuhi September]
const KUNCI = { M1: [79.76, 80.53, false], M2: [92.54, 94, false], M3: [96, 97, false], M5: [71.43, 75, false], J1: [76.69, 79, false], J2: [8.33, 6.67, false], M6: [61, 63.33, false], M7: [93.33, 93.75, false], M8: [86.19, 87, true], M9: [81.13, 82.5, true], M4: [92, 94, false], J3: [58.82, 70.83, false] };

test("INM: 12 indikator sama dengan kunci h.16", () => {
  for (const [kode, [sep, tw, ok]] of Object.entries(KUNCI)) {
    const i = INM.indikator.find((x) => x.kode === kode);
    assert.equal(r2(H.nilaiInm(i, INM, "2026-09").capaian), sep, kode);
    assert.equal(H.nilaiInm(i, INM, "2026-09").memenuhi, ok, kode);
    assert.equal(r2(H.nilaiInm(i, INM, "2026-T3").capaian), tw, kode);
  }
});

test("INM: pencapaian, warna, dan prioritas Triwulan III (h.8–9)", () => {
  const xs = H.semuaInm(INM, "2026-T3");
  const j = xs.filter((x) => x.wilayah === "manajerial");
  assert.deepEqual(j.map((x) => r2(x.pencapaian)), [98.75, 66.67, 88.54, 104.43]);
  assert.deepEqual(j.map((x) => x.warna), ["hijau", "merah", "kuning", "hijau"]);
  assert.equal(r2(j.reduce((a, x) => a + x.pencapaian, 0) / 4), 89.6);
  assert.deepEqual(H.prioritas(xs).slice(0, 3).map((x) => x.kode), ["J2", "M6", "J3"]);
});

test("INM: aturan form dan kunci tanggal 10 (h.12)", () => {
  const M1 = INM.indikator[0], J2 = INM.indikator[5];
  assert.ok(H.periksaIsian(M1, 150, 199, "")[0].tahan);
  assert.ok(H.periksaIsian(J2, 50, 5, "")[0].tahan);
  assert.equal(H.periksaIsian(J2, 0, 0, "tidak ada layanan operasi").length, 0);
  assert.equal(H.periksaIsian(J2, 0, 0, "")[0].tahan, false);
  assert.equal(H.nilaiInm(J2, { laporan: { "2026-10": { isi: { J2: [0, 0] } } }, kepuasan: {}, ambang }, "2026-10").capaian, null);
  assert.equal(H.terkunci("2026-09", "2026-10-10"), false);
  assert.equal(H.terkunci("2026-09", "2026-10-11"), true);
  assert.equal(H.batasKirim("2026-12"), "2027-01-10");
});
