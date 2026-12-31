/* Kalkulator KPI Dashboard BSC: isi angka di dalam kalimat, hasil langsung muncul dan tersimpan otomatis.
   KPI BSC disimpan ke Ubah data. KPI yang diambil dari INM (dariInm) disimpan ke Input laporan dan Rekap. */
(function () {
  "use strict";
  const H = window.Hitung, App = window.App;
  const { $, $$, aman, angka, status, isi } = App;

  // {id} di dalam kalimat menjadi kotak isian.
  const KPI = {
    K1: { kal: "Pendapatan operasional Rp {pend} dan biaya operasional Rp {biaya}.", f: (v) => (v.pend / v.biaya) * 100 },
    K3: { kal: "Pendapatan layanan Rp {pend} dan total belanja, termasuk investasi, Rp {belanja}.", f: (v) => (v.pend / v.belanja) * 100 },
    K2: { kal: "Piutang usaha Rp {piutang} dan pendapatan usaha setahun Rp {usaha}.", f: (v) => (v.piutang / v.usaha) * 360 },
    I1: { kal: "Ada {hp} hari perawatan pada {tt} tempat tidur selama {hari} hari.", f: (v) => (v.hp / (v.tt * v.hari)) * 100 },
    I2: { kal: "Jumlah lama dirawat {ld} hari untuk {keluar} pasien keluar (hidup + mati).", f: (v) => v.ld / v.keluar },
    I3: { kal: "Ada {tt} tempat tidur selama {hari} hari, {hp} hari perawatan, dan {keluar} pasien keluar (hidup + mati).", f: (v) => (v.tt * v.hari - v.hp) / v.keluar },
    I4: { kal: "Ada {keluar} pasien keluar (hidup + mati) dari {tt} tempat tidur selama {hari} hari.", f: (v) => (v.keluar * 365) / (v.tt * v.hari) },
    L1: { kal: "Dari {akhir} karyawan, {latih} mendapat pelatihan ≥ 20 jam.", f: (v) => (v.latih / v.akhir) * 100, bagian: ["latih", "akhir"] },
    L2: { kal: "Karyawan awal tahun {awal}, akhir tahun {akhir}, dan {out} orang keluar.", f: (v) => (v.out / ((v.awal + v.akhir) / 2)) * 100 },
    L3: { kal: "Ada {jam} jam pelatihan untuk {akhir} karyawan.", f: (v) => v.jam / v.akhir },
    L4: { kal: "Dari {unit} unit layanan, {rme} sudah memakai RME.", f: (v) => (v.rme / v.unit) * 100, bagian: ["rme", "unit"] },
  };
  // Numerator, denominator, dan target mengikuti lampiran PMK 30/2022.
  const INM = {
    J1: { kal: "Dari {d} pasien rawat jalan yang diobservasi, {n} menunggu ≤ 60 menit.", f: (v) => (v.n / v.d) * 100, bagian: ["n", "d"], hlm: 50 },
    J4: { kal: "Total nilai survei {n} dari {d} unsur yang terisi.", f: (v) => (v.n / v.d) * 25, hlm: 62 },
  };
  const NAMA = { pend: "Pendapatan layanan atau operasional", biaya: "Biaya operasional", belanja: "Total belanja", piutang: "Piutang usaha", usaha: "Pendapatan usaha setahun", hp: "Hari perawatan", tt: "Jumlah tempat tidur", hari: "Hari dalam periode", ld: "Jumlah lama dirawat", keluar: "Pasien keluar", akhir: "Karyawan akhir tahun", awal: "Karyawan awal tahun", out: "Karyawan keluar", latih: "Karyawan terlatih minimal 20 jam", jam: "Total jam pelatihan", unit: "Total unit layanan", rme: "Unit yang memakai RME", n: "Numerator", d: "Denominator", nilai: "Realisasi" };

  function item(k) {
    const r = k.dariInm ? INM[k.dariInm] : KPI[k.kode] || { kal: "Realisasinya {nilai}.", f: (v) => v.nilai };
    return r && { k, ...r, inm: k.dariInm || null, id: Array.from(r.kal.matchAll(/{(\w+)}/g), (m) => m[1]) };
  }
  const semua = () => App.dataBsc().kpi.map(item).filter(Boolean);

  /* ---------- angka ---------- */
  // "1.500" dan "1.500,5" dibaca ribuan; "3,2" dan "3.2" dibaca desimal.
  function baca(t) {
    t = String(t == null ? "" : t).replace(/\s/g, "");
    if (!t) return null;
    const s = /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(",", ".");
    return /^(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN;
  }
  const rapi = (x) => x.toLocaleString("id-ID", { maximumFractionDigits: 6 });

  let kode = null, bulan = null, otomatis = true;
  let V = {};          // isian KPI yang sedang dibuka
  const terakhir = {}; // angka yang terakhir diketik, dipakai lagi oleh KPI lain yang memerlukan data sama
  let potret = null;   // keadaan sebelum disimpan, untuk Urungkan

  const mentahTersimpan = (x) => {
    if (!x.inm) return x.k.mentah || null;
    const a = App.isiInm(x.inm, bulan);
    return a && { n: a[0], d: a[1] };
  };
  function muat(x) {
    const m = mentahTersimpan(x);
    V = {};
    x.id.forEach((i) => { const v = m ? m[i] : x.inm ? null : terakhir[i]; V[i] = v == null ? "" : rapi(v); });
    potret = null;
  }

  function hitung(x) {
    const v = Object.fromEntries(x.id.map((i) => [i, baca(V[i])])), xs = Object.values(v);
    if (xs.some(Number.isNaN)) return { galat: "Isi dengan angka saja." };
    if (xs.includes(null)) return {};
    if (x.bagian && v[x.bagian[0]] > v[x.bagian[1]]) return { galat: "Bagian tidak boleh lebih besar dari jumlah seluruhnya." };
    if (x.inm && !xs.every(Number.isInteger)) return { galat: "Pakai bilangan bulat." };
    const h = x.f(v);
    if (!Number.isFinite(h)) return { galat: "Jumlah pembagi tidak boleh 0." };
    if (h < 0) return { galat: "Hari perawatan melebihi tempat tidur × hari. Periksa lagi." };
    if (x.inm === "J4" && (h < 25 || h > 100)) return { galat: "Rata-rata nilai per unsur harus 1–4. Periksa lagi." };
    const k = { ...x.k, realisasi: Math.round(h * 100) / 100 };
    return { v, h: k.realisasi, warna: H.warna(H.capaian(k), App.dataBsc().ambang), ok: H.memenuhi(k) };
  }

  /* ---------- simpan ---------- */
  const terkunci = (x) => x.inm && App.kunciInm(x.inm, bulan);
  const sudah = (x, r) => { const m = mentahTersimpan(x); return !!m && x.id.every((i) => m[i] === r.v[i]); };
  function simpan(x, r) {
    if (r.h === undefined || terkunci(x) || sudah(x, r)) return;
    if (!potret) potret = x.inm ? App.potretInm(bulan) : JSON.stringify({ realisasi: x.k.realisasi, mentah: x.k.mentah });
    if (x.inm) App.simpanInm(x.inm, bulan, [r.v.n, r.v.d], "");
    else App.simpanKpi(x.k.kode, { realisasi: r.h, mentah: r.v }, "");
  }
  function urungkan(x) {
    if (x.inm) App.pulihInm(bulan, potret, "Data INM dikembalikan.");
    else App.simpanKpi(x.k.kode, { mentah: undefined, ...JSON.parse(potret) }, `${x.k.nama} dikembalikan.`);
  }

  /* ---------- tampilan ---------- */
  const satuan = (k) => (k.satuan === "%" ? "%" : k.satuan ? " " + aman(k.satuan) : "");
  const tempat = (x) => (!x.inm ? '<a href="#bsc/ubah">Ubah data</a>' : x.inm === "J4" ? `<a href="#inm/rekap">Rekap INM</a> ${App.triwulanInm()}` : `<a href="#inm/input">Input laporan</a> dan <a href="#inm/rekap">Rekap INM</a>`);
  function hasil(x, r) {
    const ada = r.h !== undefined;
    return `<p class="kk-nama">${aman(x.k.nama)}</p><p class="kk-besar">${ada ? angka(r.h, 2) + satuan(x.k) : "–"}</p>
      ${ada ? status(r.warna) + `<p>${r.ok ? "Sudah" : "Belum"} memenuhi target ${App.tulisTarget(x.k)}.</p>` : r.galat ? `<p class="kk-galat">${r.galat}</p>` : `<p>Isi angkanya, hasil langsung muncul. Target ${App.tulisTarget(x.k)}.</p>`}`;
  }
  function catatan(x, r) {
    const kini = App.realisasi(x.k.kode), nilai = kini == null ? "belum ada" : angka(kini) + satuan(x.k);
    const dipakai = `Angka di dashboard${x.inm ? " untuk " + App.triwulanInm() : ""}: <b>${nilai}</b>.`;
    if (terkunci(x)) return `<p>Laporan ini sudah terkunci, jadi hasilnya tidak bisa disimpan. ${dipakai}</p>`;
    const beres = r.h !== undefined && sudah(x, r);
    return `<p>${beres ? `Tersimpan di ${tempat(x)}. ` : r.h !== undefined ? "Belum disimpan. " : ""}${dipakai}</p>
      ${r.h !== undefined && !beres ? '<button class="tombol utama" type="button" data-aksi="simpan">Simpan</button>' : ""}${potret ? '<button class="tombol" type="button" data-aksi="urung">Urungkan</button>' : ""}`;
  }

  App.halaman.bsc.kalkulator = function () {
    const xs = semua();
    if (!xs.length) { isi.innerHTML = '<div class="pembuka"><h1>Kalkulator KPI</h1><p>Belum ada KPI. Tambahkan di <a href="#bsc/ubah">Ubah data</a>.</p></div>'; return; }
    if (!xs.some((x) => x.k.kode === kode)) kode = xs[0].k.kode;
    const bulanInm = App.bulanInm();
    if (!bulanInm.some((b) => b.id === bulan)) bulan = (bulanInm.filter((b) => !b.kunci).pop() || bulanInm[2]).id;
    isi.innerHTML = `<div class="pembuka"><h1>Kalkulator KPI</h1><p>Isi angkanya, hasil langsung muncul dan tersimpan sebagai draf di browser ini.</p></div><div id="kk"></div>`;
    const el = $("#kk");
    const kini = () => semua().find((x) => x.k.kode === kode);

    const segarkan = () => { const x = kini(), r = hitung(x); $(".kk-hasil", el).innerHTML = hasil(x, r); $(".kk-simpan", el).innerHTML = catatan(x, r); };
    const lukis = (fokus) => {
      const x = kini(), p = App.dataBsc().perspektif.filter((q) => semua().some((y) => y.k.perspektif === q.id));
      el.innerHTML = `<div class="kk-segmen" role="group" aria-label="Perspektif">${p.map((q) => `<button type="button" data-p="${aman(q.id)}" aria-pressed="${q.id === x.k.perspektif}">${aman(q.nama)}</button>`).join("")}</div>
        <div class="kk-chip" role="group" aria-label="KPI">${semua().filter((y) => y.k.perspektif === x.k.perspektif).map((y) => `<button type="button" data-kode="${aman(y.k.kode)}" aria-pressed="${y.k.kode === kode}">${aman(y.k.nama)}</button>`).join("")}</div>
        <div class="kartu kk-kalimat">${x.inm === "J1" ? `<label class="kk-bulan">Bulan laporan<select id="kk-bulan">${App.bulanInm().map((b) => `<option value="${b.id}"${b.id === bulan ? " selected" : ""}>${b.nama}${b.kunci ? " (terkunci)" : ""}</option>`).join("")}</select></label>` : ""}
          <p>${x.kal.split(/({\w+})/).map((t) => { const i = t.slice(1, -1); return /^{/.test(t) ? `<input type="text" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="0" data-id="${i}" aria-label="${NAMA[i]}" value="${aman(V[i])}">` : aman(t); }).join("")}</p>
          <p class="kecil">${x.inm ? `Rumus dan target: PMK 30/2022, hlm. ${x.hlm}.` : `${aman(x.k.rumus)}${x.k.rumus ? ". " : ""}Periode ${aman(x.k.periode || App.dataBsc().rs.periode)}.`}</p>
          <div class="aksi"><label class="centang"><input type="checkbox" id="kk-otomatis"${otomatis ? " checked" : ""}>Simpan otomatis</label><button class="tombol" type="button" data-aksi="kosong">Kosongkan isian</button></div></div>
        <div class="kk-hasil" aria-live="polite"></div><div class="kk-simpan" aria-live="polite"></div>`;
      segarkan();
      const t = fokus && $(fokus, el);
      if (t) t.focus();
    };
    const buka = (k, fokus) => { kode = k; muat(kini()); lukis(fokus); };
    buka(kode);

    el.oninput = (e) => {
      const i = e.target.dataset.id;
      if (!i) return;
      V[i] = e.target.value;
      e.target.setAttribute("aria-invalid", String(Number.isNaN(baca(V[i]))));
      segarkan();
    };
    // Disimpan setelah satu angka selesai diisi (Enter atau pindah kotak), bukan pada setiap ketikan.
    el.onchange = (e) => {
      if (e.target.id === "kk-bulan") { bulan = e.target.value; return buka(kode, "#kk-bulan"); }
      if (e.target.id === "kk-otomatis") otomatis = e.target.checked;
      const i = e.target.dataset.id, n = i ? baca(V[i]) : null;
      if (i && n !== null && !Number.isNaN(n)) { e.target.value = V[i] = rapi(n); if (!kini().inm) terakhir[i] = n; }
      if (i && otomatis) simpan(kini(), hitung(kini()));
      segarkan();
    };
    el.addEventListener("focusin", (e) => { if (e.target.dataset.id) e.target.select(); });
    el.onkeydown = (e) => { // Enter pindah ke isian berikutnya
      if (e.key !== "Enter" || !e.target.dataset.id) return;
      e.preventDefault();
      const q = $$("[data-id]", el), b = q[q.indexOf(e.target) + 1];
      if (b) b.focus(); else e.target.blur();
    };
    el.onclick = (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      if (d.p) buka(semua().find((x) => x.k.perspektif === d.p).k.kode, `[data-p="${CSS.escape(d.p)}"]`);
      else if (d.kode) buka(d.kode, `[data-kode="${CSS.escape(d.kode)}"]`);
      else if (d.aksi === "simpan") { simpan(kini(), hitung(kini())); segarkan(); }
      else if (d.aksi === "urung") { urungkan(kini()); buka(kode, "[data-id]"); }
      else if (d.aksi === "kosong") { Object.keys(V).forEach((i) => (V[i] = "")); lukis("[data-id]"); }
    };
  };
})();
