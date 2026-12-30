/* Rumus BSC (Modul Pertemuan 6 h.5–6) dan INM (Modul Pertemuan 11 h.6–8). Tidak menyentuh tampilan. */
(function (root) {
  "use strict";

  const ada = (x) => typeof x === "number" && Number.isFinite(x);
  // Modul membulatkan setiap langkah ke satu desimal; hasil di sini mengikuti cara itu.
  const bulat1 = (x) => Math.round((x + 1e-9) * 10) / 10;
  const rata = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

  const jenis1 = (r, t) => (t > 0 ? (r / t) * 100 : null);
  const jenis2 = (r, t) => (t > 0 ? 100 - ((r - t) / t) * 100 : r <= t ? 100 : 0);

  const batas = (c) => Math.min(120, Math.max(0, c));

  function capaian(k) {
    const r = k.realisasi;
    if (!ada(r)) return null;
    let c = null;
    if (k.jenis === "besar" && ada(k.target)) c = jenis1(r, k.target);
    else if (k.jenis === "kecil" && ada(k.target)) c = jenis2(r, k.target);
    else if (k.jenis === "rentang" && ada(k.min) && ada(k.max))
      c = r < k.min ? jenis1(r, k.min) : r > k.max ? jenis2(r, k.max) : 100;
    if (c === null) return null;
    return bulat1(batas(c));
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

  /* ---------- INM: tanpa pembulatan antarlangkah (Modul P11 h.7) ---------- */
  const bulanTriwulan = (q) => { const [y, t] = q.split("-T"); return [2, 1, 0].map((m) => y + "-" + String(t * 3 - m).padStart(2, "0")); };
  const triwulan = (b) => b.slice(0, 5) + "T" + Math.ceil(+b.slice(5) / 3);

  function nilaiInm(ind, data, periode) {
    const kuartal = periode.includes("T");
    const bulan = (kuartal ? bulanTriwulan(periode) : [periode]).filter((b) => data.laporan[b]);
    const sel = bulan.map((b) => data.laporan[b].isi[ind.kode]).filter((x) => x && ada(x[0]));
    let num = null, denum = null, c = null;
    if (ind.indeks) {
      const s = kuartal && data.kepuasan[periode];
      if (sel.length) c = sel[sel.length - 1][0];
      else if (s && s.unsur > 0) c = (s.nilai / s.unsur) * 25;
    } else if (sel.length) {
      num = sel.reduce((a, x) => a + x[0], 0);
      denum = sel.reduce((a, x) => a + x[1], 0);
      if (denum > 0) c = (num / denum) * 100;
    }
    const p = c === null ? null : batas(ind.polaritas === "kecil" ? jenis2(c, ind.target) : jenis1(c, ind.target));
    const e = 1e-9;
    return Object.assign({}, ind, {
      num, denum, capaian: c, pencapaian: p,
      memenuhi: c === null ? null : ind.polaritas === "kecil" ? c <= ind.target + e : c >= ind.target - e,
      warna: warna(p === null ? null : p + e, data.ambang),
    });
  }
  const semuaInm = (data, periode) => data.indikator.map((i) => nilaiInm(i, data, periode));
  // Merah lebih dulu, lalu pencapaian terendah. Karena merah selalu paling rendah, cukup diurutkan.
  const prioritas = (hasil) => hasil.filter((x) => x.memenuhi === false).sort((a, b) => a.pencapaian - b.pencapaian);

  function periksaIsian(ind, n, d, catatan) {
    if (n === null && d === null) return [];
    if (n === null || d === null) return [{ tahan: true, teks: "Isi numerator dan denumerator." }];
    if (n < 0 || d < 0 || !Number.isInteger(n) || !Number.isInteger(d)) return [{ tahan: true, teks: "Pakai bilangan bulat, minimal 0." }];
    const w = [];
    if (n > d) w.push({ tahan: true, teks: "Numerator lebih besar dari denumerator. Periksa lagi angkanya." });
    if (n === 0 && d === 0 && !catatan) w.push({ tahan: false, teks: "Tulis alasan 0/0 di Analisa capaian." });
    else if (ind.minDenum && d < ind.minDenum) w.push({ tahan: true, teks: `Denumerator minimal ${ind.minDenum}.` });
    return w;
  }
  // Laporan bulan b terkunci setelah tanggal 10 bulan berikutnya.
  function batasKirim(b) { let [y, m] = b.split("-").map(Number); if (++m > 12) { m = 1; y++; } return y + "-" + String(m).padStart(2, "0") + "-10"; }
  const terkunci = (b, hariIni) => hariIni > batasKirim(b);

  const api = { capaian, memenuhi, warna, nilai, bulat1, nilaiInm, semuaInm, prioritas, periksaIsian, batasKirim, terkunci, triwulan, bulanTriwulan };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Hitung = api;
})(typeof self !== "undefined" ? self : this);
