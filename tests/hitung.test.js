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
