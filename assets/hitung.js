/* Rumus penilaian sesuai Modul Pertemuan 6 h.5–6. Tidak menyentuh tampilan. */
(function (root) {
  "use strict";

  const ada = (x) => typeof x === "number" && Number.isFinite(x);
  // Modul membulatkan setiap langkah ke satu desimal; hasil di sini mengikuti cara itu.
  const bulat1 = (x) => Math.round((x + 1e-9) * 10) / 10;
  const rata = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

  const jenis1 = (r, t) => (t > 0 ? (r / t) * 100 : null);
  const jenis2 = (r, t) => (t > 0 ? 100 - ((r - t) / t) * 100 : r <= t ? 100 : 0);

  function capaian(k) {
    const r = k.realisasi;
    if (!ada(r)) return null;
    let c = null;
    if (k.jenis === "besar" && ada(k.target)) c = jenis1(r, k.target);
    else if (k.jenis === "kecil" && ada(k.target)) c = jenis2(r, k.target);
    else if (k.jenis === "rentang" && ada(k.min) && ada(k.max))
      c = r < k.min ? jenis1(r, k.min) : r > k.max ? jenis2(r, k.max) : 100;
    if (c === null) return null;
    return bulat1(Math.min(120, Math.max(0, c)));
  }

  function memenuhi(k) {
    if (capaian(k) === null) return null;
    if (k.jenis === "besar") return k.realisasi >= k.target;
    if (k.jenis === "kecil") return k.realisasi <= k.target;
    return k.realisasi >= k.min && k.realisasi <= k.max;
  }

  function warna(c, ambang) {
    if (c === null) return "kosong";
    return c >= ambang.hijau ? "hijau" : c >= ambang.kuning ? "kuning" : "merah";
  }

  function nilai(data) {
    const kpi = data.kpi.map((k) => {
      const c = capaian(k);
      return Object.assign({}, k, { capaian: c, warna: warna(c, data.ambang), memenuhi: memenuhi(k) });
    });
    const perspektif = data.perspektif.map((p) => {
      const cs = kpi.filter((k) => k.perspektif === p.id && k.skor && k.capaian !== null).map((k) => k.capaian);
      const s = cs.length ? bulat1(rata(cs)) : null;
      return Object.assign({}, p, { skor: s, warna: warna(s, data.ambang) });
    });
    const terisi = perspektif.filter((p) => p.skor !== null);
    const total = terisi.length ? bulat1(rata(terisi.map((p) => p.skor))) : null;
    return { kpi, perspektif, total, warna: warna(total, data.ambang), lengkap: terisi.length === perspektif.length };
  }

  const api = { capaian, memenuhi, warna, nilai, bulat1 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Hitung = api;
})(typeof self !== "undefined" ? self : this);
