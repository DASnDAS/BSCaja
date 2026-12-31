/* Dashboard INM: 13 Indikator Nasional Mutu. Memakai alat bersama dari app.js. */
(function () {
  "use strict";
  const H = window.Hitung, App = window.App, ASAL = window.DATA_INM;
  const { $, $$, aman, angka, salin, status, isi, kabari } = App;
  const KUNCI = "dashboard-inm-draf", sidik = JSON.stringify(ASAL);
  const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const ROMAWI = ["", "I", "II", "III", "IV"];

  let data = salin(ASAL), adaDraf = false;
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI));
    if (d && d.sidik === sidik) { data = d.data; adaDraf = true; } else if (d) localStorage.removeItem(KUNCI);
  } catch (e) { /* penyimpanan browser tidak tersedia */ }

  function simpan(pesan) {
    adaDraf = true;
    let ok = true;
    try { localStorage.setItem(KUNCI, JSON.stringify({ sidik, data })); } catch (e) { ok = false; }
    App.hitungUlang(); App.kerangka();
    kabari(ok ? pesan : pesan + " Browser ini tidak bisa menyimpan draf, jadi segera unduh inm.js.");
  }
  App.draf.inm = { ada: () => adaDraf, buang() {
    try { localStorage.removeItem(KUNCI); } catch (e) { /* tidak ada draf tersimpan */ }
    data = salin(ASAL); adaDraf = false; periode = periodeAwal(); bulan = bulanAwal();
  } };

  /* ---------- periode ---------- */
  const namaPeriode = (p) => (p.includes("T") ? `Triwulan ${ROMAWI[+p.slice(6)]} ${p.slice(0, 4)}` : `${BULAN[+p.slice(5) - 1]} ${p.slice(0, 4)}`);
  const daftarBulan = () => Object.keys(data.laporan).sort();
  const daftarTriwulan = () => Array.from(new Set(daftarBulan().map(H.triwulan)));
  const lengkap = (q) => H.bulanTriwulan(q).every((b) => data.laporan[b]);
  const periodeAwal = () => { const q = daftarTriwulan(), l = q.filter(lengkap); return l[l.length - 1] || q[q.length - 1] || data.periodeBsc; };
  const bulanAwal = () => { const b = daftarBulan(); return b.find((x) => data.laporan[x].status !== "Terkirim") || b[b.length - 1] || data.tanggalSimulasi.slice(0, 7); };
  let periode = periodeAwal(), bulan = bulanAwal();
  const tanggal = (t) => { const [y, m, d] = t.split("-"); return `${+d} ${BULAN[m - 1]} ${y}`; };

  App.catatanInm = () => data.catatan;
  App.angkaInm = (kode) => {
    const i = data.indikator.find((x) => x.kode === kode);
    const n = i && H.nilaiInm(i, data, data.periodeBsc);
    return n && n.capaian !== null ? { nilai: Math.round(n.capaian * 100) / 100, periode: namaPeriode(data.periodeBsc) } : null;
  };

  /* ---------- dipakai Kalkulator di Dashboard BSC ----------
     J1 disimpan per bulan. J4 disimpan sebagai survei triwulan, kecuali indeksnya sudah ada di laporan Juni atau Desember. */
  const bulanBsc = () => H.bulanTriwulan(data.periodeBsc);
  const indeksDiLaporan = () => { const l = data.laporan[bulanBsc()[2]]; return !!(l && l.isi.J4); };
  App.triwulanInm = () => namaPeriode(data.periodeBsc);
  App.bulanInm = () => bulanBsc().map((b) => ({ id: b, nama: namaPeriode(b), kunci: H.terkunci(b, data.tanggalSimulasi) }));
  App.kunciInm = (kode, b) => (kode === "J4" ? indeksDiLaporan() && H.terkunci(bulanBsc()[2], data.tanggalSimulasi) : H.terkunci(b, data.tanggalSimulasi));
  App.isiInm = (kode, b) => {
    if (kode === "J4") { const s = data.kepuasan[data.periodeBsc]; return s ? [s.nilai, s.unsur] : null; }
    return (data.laporan[b] && data.laporan[b].isi[kode]) || null;
  };
  App.simpanInm = (kode, b, [n, d], pesan) => {
    if (kode === "J4") {
      data.kepuasan[data.periodeBsc] = { nilai: n, unsur: d };
      if (indeksDiLaporan()) { const l = data.laporan[bulanBsc()[2]]; l.isi.J4 = [Math.round((n / d) * 2500) / 100]; l.status = "Belum Terkirim"; }
      rekapPeriode = data.periodeBsc;
    } else {
      const l = data.laporan[b] || (data.laporan[b] = { status: "", isi: {}, analisa: {} });
      l.isi[kode] = [n, d]; l.status = "Belum Terkirim"; // laporan yang diubah perlu dikirim ulang
      bulan = rekapPeriode = b;
    }
    simpan(pesan);
  };
  App.potretInm = () => JSON.stringify({ laporan: data.laporan, kepuasan: data.kepuasan });
  App.pulihInm = (b, potret, pesan) => { Object.assign(data, JSON.parse(potret)); simpan(pesan); };

  const pilihPeriode = (id, v, hanyaTriwulan) => `<label>Periode<select id="${id}">${daftarTriwulan().concat(hanyaTriwulan ? [] : daftarBulan()).map((p) => `<option value="${p}"${p === v ? " selected" : ""}>${namaPeriode(p)}</option>`).join("")}</select></label>`;
  const kurang = (p) => { if (!p.includes("T") || lengkap(p)) return ""; return `<p class="ket-periode">${namaPeriode(p)} baru berisi ${H.bulanTriwulan(p).filter((b) => data.laporan[b]).length} dari 3 bulan.</p>`; };
  const u = (i) => (i.indeks ? "" : "%");
  const tTarget = (i) => (i.polaritas === "kecil" ? "≤ " : i.target === 100 ? "" : "≥ ") + angka(i.target) + u(i);
  const tCapaian = (x) => (x.capaian === null ? "–" : angka(x.capaian, 2) + u(x));
  const tStandar = (x) => (x.memenuhi === null ? "–" : x.memenuhi ? "Ya" : "Tidak");
  const kosong = '<div class="pembuka"><h1>Belum ada laporan</h1><p>Isi bulan pertama di <a href="#inm/input">Input laporan</a>.</p></div>';

  /* ---------- grafik ---------- */
  function garis(i, o) {
    const o2 = Object.assign({ w: 320, h: 170, garis: "#232325", teks: "#232325", sasaran: "#7a4be0", latar: "#fff" }, o);
    const t = daftarBulan().map((b) => ({ b, c: H.nilaiInm(i, data, b).capaian })).filter((x) => x.c !== null).slice(-6);
    if (!t.length) return "<p>Belum ada data bulanan.</p>";
    const v = t.map((x) => x.c).concat(i.target), lo = Math.min(...v), hi = Math.max(...v), rg = hi - lo || 1;
    const X = (n) => (t.length === 1 ? o2.w / 2 : 34 + (n * (o2.w - 68)) / (t.length - 1)), Y = (c) => o2.h - 44 - ((c - lo) / rg) * (o2.h - 88);
    const naik = (n) => { const a = t[n - 1] ? t[n - 1].c : t[n].c, b = t[n + 1] ? t[n + 1].c : t[n].c; return t[n].c >= (a + b) / 2; };
    return `<svg viewBox="0 0 ${o2.w} ${o2.h}" role="img" aria-label="${aman(i.nama)}: ${t.map((x) => namaPeriode(x.b) + " " + angka(x.c, 2) + "%").join(", ")}. Target ${tTarget(i)}.">
      <path d="M12 ${Y(i.target)}H${o2.w - 12}" stroke="${o2.sasaran}" stroke-width="2" stroke-dasharray="6 5"/>
      <path d="${t.map((x, n) => (n ? "L" : "M") + X(n) + " " + Y(x.c)).join("")}" fill="none" stroke="${o2.garis}" stroke-width="2.500" stroke-linejoin="round"/>
      ${t.map((x, n) => `<g><title>${namaPeriode(x.b)}: ${angka(x.c, 2)}%</title><circle cx="${X(n)}" cy="${Y(x.c)}" r="14" fill="transparent"/><circle cx="${X(n)}" cy="${Y(x.c)}" r="5" fill="${o2.garis}" stroke="${o2.latar}" stroke-width="2"/>
        <text x="${X(n)}" y="${Y(x.c) + (naik(n) ? -12 : 23)}" text-anchor="middle" font-size="13" font-weight="700" fill="${o2.teks}" stroke="${o2.latar}" stroke-width="4" paint-order="stroke">${angka(x.c, 1)}%</text>
        <text x="${X(n)}" y="${o2.h - 6}" text-anchor="middle" font-size="12" fill="${o2.teks}">${BULAN[+x.b.slice(5) - 1].slice(0, 3)}</text></g>`).join("")}</svg>`;
  }
  const kartuTren = (i) => `<figure class="kartu"><figcaption><b>${aman(i.nama)}</b><span class="kecil"><i class="putus"></i>${i.polaritas === "kecil" ? "Batas" : "Target"} ${tTarget(i)}</span></figcaption>${garis(i)}</figure>`;

  const batangan = (xs) => `<div class="grafik-batang" role="img" aria-label="Pencapaian: ${xs.map((x) => aman(x.nama) + " " + (x.pencapaian === null ? "belum ada data" : angka(x.pencapaian, 2) + "%")).join(", ")}">
    <div class="gb-kepala"><span></span><div><b style="left:${85 / 1.2}%">85%</b><b style="left:${95 / 1.2}%">95%</b></div><span></span></div>
    ${xs.map((x) => `<div class="gb-baris" title="${aman(x.nama)}: ${x.pencapaian === null ? "belum ada data" : angka(x.pencapaian, 2) + "%"}"><span>${x.kode} ${aman(x.nama)}</span><div>${x.pencapaian === null ? "" : `<i class="b-${x.warna}" style="width:${x.pencapaian / 1.2}%"></i>`}<s style="left:${85 / 1.2}%"></s><s style="left:${95 / 1.2}%"></s></div><span class="angka">${x.pencapaian === null ? "–" : angka(x.pencapaian, 2) + "%"}</span></div>`).join("")}</div>`;

  const tabel = (xs) => `<div class="gulir"><table><thead><tr><th>Indikator</th><th>Polaritas</th><th class="angka">Num.</th><th class="angka">Denum.</th><th class="angka">Capaian</th><th class="angka">Target</th><th class="angka">Pencapaian</th><th>Memenuhi standar</th><th>Warna</th></tr></thead><tbody>
    ${xs.map((x) => `<tr><th scope="row">${x.kode} ${aman(x.nama)}${x.pj ? `<details class="rinci"><summary>Profil</summary><dl><div><dt>Numerator</dt><dd>${aman(data.indikator.find((i) => i.kode === x.kode).num)}</dd></div><div><dt>Denumerator</dt><dd>${aman(data.indikator.find((i) => i.kode === x.kode).denum)}</dd></div><div><dt>Penanggung jawab data</dt><dd>${aman(x.pj)}</dd></div><div><dt>Catatan</dt><dd>${aman(x.catatan)}</dd></div></dl></details>` : ""}</th>
      <td>${x.polaritas === "kecil" ? "Makin kecil makin baik" : "Makin besar makin baik"}</td><td class="angka">${angka(x.indeks ? null : x.num)}</td><td class="angka">${angka(x.indeks ? null : x.denum)}</td><td class="angka">${tCapaian(x)}</td><td class="angka">${tTarget(x)}</td><td class="angka">${x.pencapaian === null ? "–" : angka(x.pencapaian, 2) + "%"}</td><td>${tStandar(x)}</td><td>${x.capaian === null && x.indeks ? '<span class="kecil">Disurvei tiap semester</span>' : status(x.warna)}</td></tr>`).join("")}</tbody></table></div>`;

  /* ---------- tafsiran otomatis ---------- */
  function tafsiran(xs) {
    const ada = xs.filter((x) => x.capaian !== null), ok = ada.filter((x) => x.memenuhi), pr = H.prioritas(xs).slice(0, 3);
    const semu = ada.filter((x) => x.warna === "hijau" && !x.memenuhi);
    if (!ada.length) return "Belum ada data untuk periode ini.";
    return `Pada ${namaPeriode(periode)}, ${ok.length} dari ${ada.length} INM yang punya data memenuhi standar. ` +
      (pr.length ? `Prioritas perbaikan berdasarkan pencapaian terendah adalah ${pr.map((x) => `${x.nama.toLowerCase().replace("sc ", "SC ")} (${angka(x.pencapaian, 2)}%)`).join(", ").replace(/, ([^,]*,\d+%\))$/, ", lalu $1")}. ` : "") +
      (semu.length ? `${semu.map((x, n) => (n ? x.nama.toLowerCase() : x.nama)).join(" dan ")} berwarna hijau, tetapi capaiannya masih belum memenuhi standar PMK, jadi tetap perlu dibahas.` : "");
  }

  /* ---------- halaman ---------- */
  let chip = null;
  function ringkasan() {
    if (!daftarBulan().length) { isi.innerHTML = kosong; return; }
    const xs = H.semuaInm(data, periode), ada = xs.filter((x) => x.capaian !== null), ok = ada.filter((x) => x.memenuhi), pr = H.prioritas(xs).slice(0, 3);
    const calon = pr.filter((x) => !x.indeks).concat(xs.filter((x) => !x.indeks)).slice(0, 3);
    if (!calon.some((x) => x.kode === chip)) chip = calon[0].kode;
    isi.innerHTML = App.pembuka({
      judul: `${ok.length} dari ${ada.length}`,
      sub: "indikator mutu memenuhi standar",
      ket: `${aman(data.rs)}, ${namaPeriode(periode)}.`,
      ponselJudul: "Tren bulanan",
      ponsel: `<div class="chip" role="group" aria-label="Pilih indikator">${calon.map((x) => `<button type="button" data-k="${x.kode}">${x.kode}</button>`).join("")}</div><div id="mini"></div>`,
      stiker1: pr.length ? "Prioritas 1: " + aman(pr[0].nama) : "Semua memenuhi standar",
      stiker2: aman(data.label),
    }) + `<section class="dua-kolom"><div><h2>Tiga prioritas</h2><p>Merah lebih dulu, lalu pencapaian terendah dari semua INM.</p>
        <ol class="prioritas">${pr.map((x) => `<li><div><b>${aman(x.nama)}</b><span class="kecil">Capaian ${tCapaian(x)}, target ${tTarget(x)}</span></div><div class="pr-angka">${angka(x.pencapaian, 2)}%${status(x.warna)}</div></li>`).join("") || "<li>Tidak ada. Semua indikator memenuhi standar.</li>"}</ol></div>
      <div><h2>Tafsiran</h2><p class="tafsir">${aman(tafsiran(xs))}</p><p><a href="#inm/analisa">Lihat analisa dan rencana tindak lanjut</a></p></div></section>`;
    App.molekul($("#molekul"), xs.map((x) => ({ kode: x.kode, nama: x.nama, ok: x.memenuhi })));
    const mini = () => {
      const i = data.indikator.find((x) => x.kode === chip);
      $$(".chip button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === chip)));
      $("#mini").innerHTML = `<p>${aman(i.nama)}<span>${i.polaritas === "kecil" ? "Batas" : "Target"} ${tTarget(i)}</span></p>` + garis(i, { w: 280, h: 165, garis: "#c4f25a", teks: "#fff", sasaran: "#b28aff", latar: "#1c1c1e" });
    };
    $$(".chip button").forEach((b) => (b.onclick = () => { chip = b.dataset.k; mini(); }));
    mini();
  }

  let wilayah = "";
  function capaian() {
    if (!daftarBulan().length) { isi.innerHTML = kosong; return; }
    isi.innerHTML = `<div class="pembuka"><h1>13 indikator</h1><p>Angka triwulan dihitung dari jumlah numerator dibagi jumlah denumerator, bukan rata-rata persen bulanan.</p></div>
      <div class="saring">${pilihPeriode("p", periode)}<label>Wilayah<select id="w">${[["", "Semua wilayah"], ["medis", "Medis"], ["manajerial", "Manajerial"]].map(([a, b]) => `<option value="${a}"${a === wilayah ? " selected" : ""}>${b}</option>`).join("")}</select></label></div><div id="hasil"></div>`;
    const lukis = () => {
      const xs = H.semuaInm(data, periode).filter((x) => !wilayah || x.wilayah === wilayah);
      $("#hasil").innerHTML = kurang(periode) + `<section class="kartu"><h2>Pencapaian terhadap target</h2><p>Garis tegak menandai batas warna 85% dan 95%.</p>${batangan(xs)}</section><section>${tabel(xs)}</section>`;
      App.labeli();
    };
    $("#p").onchange = (e) => { periode = e.target.value; lukis(); };
    $("#w").onchange = (e) => { wilayah = e.target.value; lukis(); };
    lukis();
  }

  function manajerial() {
    if (!daftarBulan().length) { isi.innerHTML = kosong; return; }
    isi.innerHTML = `<div class="pembuka"><h1>INM wilayah manajerial</h1><p>Empat indikator yang mengukur kelancaran layanan dan suara pasien. Waktu tunggu dan kepuasan pasien di sini juga dipakai Dashboard BSC.</p></div><div class="saring">${pilihPeriode("p", periode)}</div><div id="hasil"></div>`;
    const lukis = () => {
      const xs = H.semuaInm(data, periode).filter((x) => x.wilayah === "manajerial"), n = xs.filter((x) => x.pencapaian !== null);
      $("#hasil").innerHTML = kurang(periode) + `<section>${tabel(xs)}</section>
        <section class="kartu"><h2>Pencapaian terhadap target</h2><p>${n.length ? `Rata-rata ${n.length} indikator: ${angka(n.reduce((a, x) => a + x.pencapaian, 0) / n.length, 2)}%. ` : ""}Garis tegak menandai batas warna 85% dan 95%.</p>${batangan(xs)}</section>
        <section><h2>Tren bulanan</h2><div class="kisi-tren">${xs.filter((x) => !x.indeks).map(kartuTren).join("")}</div></section>`;
      App.labeli();
    };
    $("#p").onchange = (e) => { periode = e.target.value; lukis(); };
    lukis();
  }

  function tren() {
    if (!daftarBulan().length) { isi.innerHTML = kosong; return; }
    const k = data.indikator.filter((i) => !i.indeks);
    isi.innerHTML = `<div class="pembuka"><h1>Tren bulanan</h1><p>Enam bulan terakhir yang punya laporan. Skala tiap grafik berbeda, jadi bandingkan garis dengan targetnya sendiri. Kepuasan pasien tidak tampil karena disurvei tiap semester.</p></div>
      ${[["manajerial", "Wilayah manajerial"], ["medis", "Wilayah medis"]].map(([w, t]) => `<section><h2>${t}</h2><div class="kisi-tren">${k.filter((i) => i.wilayah === w).map(kartuTren).join("")}</div></section>`).join("")}`;
  }

  function analisa() {
    if (!daftarBulan().length) { isi.innerHTML = kosong; return; }
    const bs = daftarBulan();
    if (!data.laporan[bulan]) bulan = bs[bs.length - 1];
    isi.innerHTML = `<div class="pembuka"><h1>Analisa dan tindak lanjut</h1><p>Indikator yang belum memenuhi standar, dari pencapaian terendah. Analisa memuat angka, target, dan dugaan penyebab. Rencana memuat kegiatan, penanggung jawab, waktu, dan ukuran keberhasilan.</p></div>
      <div class="saring"><label>Bulan<select id="b">${bs.map((b) => `<option value="${b}"${b === bulan ? " selected" : ""}>${namaPeriode(b)}</option>`).join("")}</select></label></div><div id="hasil"></div>`;
    const lukis = () => {
      const l = data.laporan[bulan], pr = H.prioritas(H.semuaInm(data, bulan)), isiKosong = '<span class="s-kosong">Belum diisi</span>';
      $("#hasil").innerHTML = pr.length ? `<div class="gulir"><table><thead><tr><th>Indikator</th><th class="angka">Capaian</th><th>Warna</th><th>Analisa capaian</th><th>Rencana tindak lanjut</th></tr></thead><tbody>${pr.map((x) => { const a = l.analisa[x.kode] || {}; return `<tr><th scope="row">${x.kode} ${aman(x.nama)}</th><td class="angka">${tCapaian(x)}</td><td>${status(x.warna)}</td><td>${aman(a.analisa) || isiKosong}</td><td>${aman(a.rencana) || isiKosong}</td></tr>`; }).join("")}</tbody></table></div><p class="bawah-tabel"><a href="#inm/input">Isi atau ubah di Input laporan</a></p>` : "<p>Semua indikator yang punya data memenuhi standar.</p>";
      App.labeli();
    };
    $("#b").onchange = (e) => { bulan = e.target.value; lukis(); };
    lukis();
  }

  /* ---------- input laporan (tiruan SIMAR) ---------- */
  const LATIHAN = '<p class="latihan">Aplikasi latihan, bukan SIMAR Kemenkes</p>';
  function input() {
    const l = data.laporan[bulan] || { status: "Belum Terkirim", isi: {}, analisa: {} };
    const [y, m] = bulan.split("-"), kunci = H.terkunci(bulan, data.tanggalSimulasi);
    const baris = data.indikator, bisaIsiIndeks = +m === 6 || +m === 12;
    const tahun = Array.from(new Set([+y - 1, +y, +y + 1])), off = kunci ? " disabled" : "";
    isi.innerHTML = `<div class="pembuka">${LATIHAN}<h1>Input laporan INM</h1><p>Isi numerator dan denumerator, simpan, periksa di Rekap, lalu kirim. Kepuasan pasien (nomor 13) diisi pada laporan Juni dan Desember.</p></div>
      <div class="saring"><label>Bulan<select id="bl">${BULAN.map((b, n) => `<option value="${String(n + 1).padStart(2, "0")}"${n + 1 === +m ? " selected" : ""}>${b}</option>`).join("")}</select></label>
        <label>Tahun<select id="th">${tahun.map((t) => `<option${t === +y ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Tanggal hari ini (simulasi)<input type="date" id="tg" value="${data.tanggalSimulasi}"></label></div>
      <p class="ket-periode">Status: <b>${data.laporan[bulan] ? aman(l.status) : "Belum diisi"}</b>. ${kunci ? `Terkunci karena sudah lewat ${tanggal(H.batasKirim(bulan))}. Ubah tanggal simulasi untuk membukanya.` : `Bisa diubah sampai ${tanggal(H.batasKirim(bulan))}.`}</p>
      <form id="f" novalidate><div class="gulir"><table class="t-input"><thead><tr><th>No. dan indikator</th><th>Numerator</th><th>Denumerator</th><th class="angka">Capaian</th><th>Analisa dan tindak lanjut</th></tr></thead><tbody>
      ${baris.map((i) => { const v = l.isi[i.kode] || [], a = l.analisa[i.kode] || {}; const tutup = i.indeks && !bisaIsiIndeks; const sel = (n, t, x) => `<input type="number" min="0" step="${i.indeks ? "any" : 1}" inputmode="decimal" name="${i.kode}.${n}" aria-label="${t} ${aman(i.nama)}" value="${x == null ? "" : x}"${tutup ? " disabled" : off}>`;
        return `<tr data-k="${i.kode}"><th scope="row">${i.no}. ${aman(i.nama)}<span class="kecil">Target ${tTarget(i)}</span></th>${i.indeks ? `<td>${sel("n", "Indeks", v[0])}<span class="kecil">${tutup ? "Diisi pada laporan Juni dan Desember" : "Indeks 25–100"}</span></td><td><span class="kecil">Tidak ada</span></td>` : `<td>${sel("n", "Numerator", v[0])}</td><td>${sel("d", "Denumerator", v[1])}</td>`}<td class="angka"><output></output></td>
        <td><details class="rinci"${a.analisa || a.rencana ? " open" : ""}><summary>${kunci ? "Lihat" : "Tulis"}</summary><label>Analisa capaian<textarea rows="3" name="${i.kode}.a"${off}>${aman(a.analisa)}</textarea></label><label>Rencana tindak lanjut<textarea rows="3" name="${i.kode}.r"${off}>${aman(a.rencana)}</textarea></label></details><p class="galat" role="alert"></p></td></tr>`; }).join("")}
      </tbody></table></div><p class="galat" id="g" role="alert"></p>
      <div class="aksi">${kunci ? "" : '<button class="tombol utama">Simpan</button>'}<a class="tombol" href="#inm/rekap" id="lanjut">Lanjutkan ke rekap</a>${!kunci && data.laporan[bulan] ? '<button class="tombol hapus" type="button" id="hps">Hapus laporan</button>' : ""}<button class="tombol" type="button" id="unduh">Unduh inm.js</button></div></form>`;

    const f = $("#f"), baca = (n) => { const e = f.elements[n]; return !e || e.value === "" ? null : +e.value; };
    const periksaBaris = (tr) => {
      const i = data.indikator.find((x) => x.kode === tr.dataset.k), n = baca(i.kode + ".n"), d = baca(i.kode + ".d"), cat = f.elements[i.kode + ".a"].value.trim();
      const rusak = [f.elements[i.kode + ".n"], f.elements[i.kode + ".d"]].some((e) => e && e.validity.badInput);
      const w = rusak ? [{ tahan: true, teks: "Isi dengan angka saja." }] : i.indeks ? (n !== null && (n < 25 || n > 100) ? [{ tahan: true, teks: "Indeks harus 25–100." }] : []) : H.periksaIsian(i, n, d, cat);
      const x = H.nilaiInm(i, { laporan: { [bulan]: { isi: { [i.kode]: i.indeks ? [n] : [n, d] } } }, kepuasan: {}, ambang: data.ambang }, bulan);
      const sah = n !== null && (i.indeks || d !== null) && !w.some((q) => q.tahan);
      $("output", tr).innerHTML = sah && x.capaian !== null ? `${tCapaian(x)}<span class="kecil">${x.memenuhi ? "Memenuhi" : "Belum memenuhi"}</span>` : "–";
      $(".galat", tr).textContent = w.map((q) => q.teks).join(" ");
      return { i, n, d, w };
    };
    const semua = () => $$("tbody tr", f).map(periksaBaris);
    semua();
    let kotor = false;
    f.oninput = (e) => { kotor = true; periksaBaris(e.target.closest("tr")); };
    f.onsubmit = (e) => {
      e.preventDefault();
      const xs = semua(), tahan = xs.filter((x) => x.w.some((q) => q.tahan));
      $("#g").textContent = tahan.length ? `Laporan belum disimpan. Perbaiki: ${tahan.map((x) => "nomor " + x.i.no).join(", ")}.` : xs.every((x) => x.n === null) ? "Isi minimal satu indikator." : "";
      if ($("#g").textContent) return;
      const baru = { status: "Belum Terkirim", isi: {}, analisa: {} };
      xs.forEach(({ i, n, d }) => {
        if (n !== null) baru.isi[i.kode] = i.indeks ? [n] : [n, d];
        const a = f.elements[i.kode + ".a"].value.trim(), r = f.elements[i.kode + ".r"].value.trim();
        if (a || r) baru.analisa[i.kode] = { analisa: a, rencana: r };
      });
      data.laporan[bulan] = baru; kotor = false;
      simpan(`Laporan ${namaPeriode(bulan)} disimpan. Periksa di Rekap sebelum dikirim.`); input(); App.labeli();
    };
    const pindah = (fn) => (e) => { if (kotor && !confirm("Perubahan belum disimpan. Tinggalkan?")) { input(); App.labeli(); return; } fn(e); input(); App.labeli(); };
    $("#bl").onchange = pindah((e) => (bulan = y + "-" + e.target.value));
    $("#th").onchange = pindah((e) => (bulan = e.target.value + "-" + m));
    $("#tg").onchange = pindah((e) => { if (e.target.value) { data.tanggalSimulasi = e.target.value; simpan("Tanggal simulasi diubah."); } });
    $("#lanjut").onclick = (e) => { if (kotor && !confirm("Perubahan belum disimpan. Lanjutkan tanpa menyimpan?")) { e.preventDefault(); return; } rekapPeriode = data.laporan[bulan] ? bulan : null; };
    if ($("#hps")) $("#hps").onclick = () => { if (confirm(`Hapus laporan ${namaPeriode(bulan)}?`)) { delete data.laporan[bulan]; periode = periodeAwal(); simpan("Laporan dihapus."); input(); App.labeli(); } };
    $("#unduh").onclick = () => {
      if (kotor) { $("#g").textContent = "Simpan dulu perubahan Anda, lalu unduh."; return; }
      const a = document.createElement("a"), url = URL.createObjectURL(new Blob(["window.DATA_INM = " + JSON.stringify(data, null, 2) + ";\n"], { type: "text/javascript" }));
      a.href = url; a.download = "inm.js"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      kabari("inm.js diunduh. Timpa file data/inm.js di repositori.");
    };
  }

  /* ---------- rekap ---------- */
  let rekapPeriode = null;
  function rekap() {
    if (!daftarBulan().length) { isi.innerHTML = kosong; return; }
    const semua = daftarTriwulan().concat(daftarBulan());
    if (!semua.includes(rekapPeriode)) rekapPeriode = data.laporan[bulan] ? bulan : daftarBulan().slice(-1)[0];
    const p = rekapPeriode, q = p.includes("T"), bs = q ? H.bulanTriwulan(p) : [];
    const xs = H.semuaInm(data, p), semester = ["06", "12"].includes(p.slice(5));
    const l = data.laporan[p], kunci = !q && H.terkunci(p, data.tanggalSimulasi), belum = q ? [] : xs.filter((x) => !l.isi[x.kode] && (!x.indeks || semester));
    const sel = (x, b) => { const v = data.laporan[b] && data.laporan[b].isi[x.kode]; return !v ? "–" : x.indeks ? angka(v[0], 1) : `${angka(v[0])} / ${angka(v[1])}`; };
    isi.innerHTML = `<div class="pembuka">${LATIHAN}<h1>Rekap INM</h1><p>Cocokkan setiap angka dengan lembar data sebelum mengirim laporan bulanan.</p></div>
      <div class="saring">${pilihPeriode("p", p)}</div>${q ? kurang(p) : `<p class="ket-periode">Status: <b>${aman(l.status)}</b>. Batas kirim ${tanggal(H.batasKirim(p))}.${belum.length ? ` Belum diisi: nomor ${belum.map((x) => x.no).join(", ")}.` : ""}</p>`}
      <div class="gulir"><table><thead><tr><th>No. dan indikator</th>${q ? bs.map((b) => `<th class="angka">${BULAN[+b.slice(5) - 1]}</th>`).join("") : ""}<th class="angka">${q ? "Gabungan" : "Num. / denum."}</th><th class="angka">Capaian</th><th class="angka">Target</th><th>Memenuhi</th></tr></thead><tbody>
      ${xs.map((x) => `<tr><th scope="row">${x.no}. ${aman(x.nama)}${x.indeks && !q && !semester ? '<span class="kecil">Dilaporkan pada Juni dan Desember</span>' : ""}</th>${bs.map((b) => `<td class="angka">${sel(x, b)}</td>`).join("")}<td class="angka">${x.indeks || x.num === null ? "–" : angka(x.num) + " / " + angka(x.denum)}</td><td class="angka">${tCapaian(x)}</td><td class="angka">${tTarget(x)}</td><td>${tStandar(x)}</td></tr>`).join("")}</tbody></table></div>
      <div class="aksi">${q || l.status === "Terkirim" || kunci ? "" : '<button class="tombol utama" type="button" id="kirim">Kirim</button>'}<a class="tombol" href="#inm/input">Kembali ke input</a></div>${kunci && l.status !== "Terkirim" ? '<p class="galat">Batas kirim sudah lewat menurut tanggal simulasi.</p>' : ""}`;
    $("#p").onchange = (e) => { rekapPeriode = e.target.value; if (!rekapPeriode.includes("T")) bulan = rekapPeriode; rekap(); App.labeli(); };
    if ($("#kirim")) $("#kirim").onclick = () => {
      if (belum.length && !confirm(`Nomor ${belum.map((x) => x.no).join(", ")} belum diisi. Tetap kirim?`)) return;
      l.status = "Terkirim"; simpan(`Laporan ${namaPeriode(p)} terkirim (simulasi).`); rekap(); App.labeli();
    };
  }

  Object.assign(App.halaman.inm, { ringkasan, capaian, manajerial, tren, analisa, input, rekap });
})();
