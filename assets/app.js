(function () {
  "use strict";
  const H = window.Hitung;
  const App = (window.App = { halaman: { bsc: {}, inm: {} }, draf: {} });
  const ASAL = window.DATA_BSC;
  const KUNCI = "dashboard-bsc-draf";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const salin = (x) => JSON.parse(JSON.stringify(x));
  const aman = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const isi = $("#isi");

  /* ---------- data dan draf ---------- */
  const sidik = JSON.stringify(ASAL);
  let data = salin(ASAL);
  let adaDraf = false;
  try {
    const d = JSON.parse(localStorage.getItem(KUNCI));
    // Draf hanya dipakai bila data.js yang terpasang belum berubah sejak draf dibuat.
    if (d && d.sidik === sidik) { data = d.data; adaDraf = true; }
    else if (d) localStorage.removeItem(KUNCI);
  } catch (e) { /* penyimpanan browser tidak tersedia */ }

  // KPI dengan dariInm memakai angka Dashboard INM, supaya dua dashboard tidak pernah berbeda.
  const terhubung = (d) => Object.assign({}, d, { kpi: d.kpi.map((k) => {
    const x = k.dariInm && App.angkaInm ? App.angkaInm(k.dariInm) : null;
    return x ? Object.assign({}, k, { realisasi: x.nilai, periode: x.periode + ", dari Dashboard INM" }) : k;
  }) });
  let hasil;
  const hitungUlang = () => (hasil = H.nilai(terhubung(data)));
  let pilihan = null;

  function simpan(pesan) {
    adaDraf = true;
    let tersimpan = true;
    try { localStorage.setItem(KUNCI, JSON.stringify({ sidik, data })); } catch (e) { tersimpan = false; }
    hitungUlang();
    kerangka();
    kabari(tersimpan ? pesan : pesan + " Browser ini tidak bisa menyimpan draf, jadi segera unduh data.js.");
  }
  let jam;
  function kabari(t) { $("#kabar").textContent = t; clearTimeout(jam); jam = setTimeout(() => ($("#kabar").textContent = ""), 5000); }

  /* ---------- format ---------- */
  const angka = (x, d) => (x == null ? "–" : x.toLocaleString("id-ID", { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d }));
  const satuan = (k) => (k.satuan === "%" ? "%" : k.satuan ? " " + aman(k.satuan) : "");
  const tulisTarget = (k) =>
    k.jenis === "rentang" ? angka(k.min) + "–" + angka(k.max) + satuan(k) : (k.jenis === "besar" ? "≥ " : "≤ ") + angka(k.target) + satuan(k);
  const KATA = { hijau: "Hijau", kuning: "Kuning", merah: "Merah", kosong: "Belum ada data" };
  const BENTUK = {
    hijau: '<circle cx="8" cy="8" r="7.500"/><path d="M4.500 8.300l2.400 2.400 4.600-5" stroke="#fff" stroke-width="1.800" fill="none"/>',
    kuning: '<path d="M8 .8l7.600 14H.4z"/><path d="M8 5.500v4.500M8 11.300v1.600" stroke="#fff" stroke-width="1.700"/>',
    merah: '<path d="M4.900.5h6.200l4.400 4.400v6.200l-4.400 4.400H4.900L.5 11.100V4.900z"/><path d="M5.200 5.200l5.600 5.600M10.800 5.200l-5.600 5.600" stroke="#fff" stroke-width="1.700"/>',
    kosong: '<circle cx="8" cy="8" r="6.500" fill="none" stroke="currentColor" stroke-width="1.700" stroke-dasharray="3 2"/>',
  };
  const status = (w, teks) => `<span class="status s-${w}"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${BENTUK[w]}</svg>${teks || KATA[w]}</span>`;
  const cari = (kode) => hasil.kpi.find((k) => k.kode === kode);

  // Judul kolom disalin ke setiap sel untuk tampilan ponsel.
  function labeli() {
    $$("table", isi).forEach((t) => {
      const j = $$("thead th", t).map((x) => x.textContent);
      $$("tbody tr", t).forEach((r) => Array.from(r.children).forEach((c, n) => { if (c.tagName === "TD" && c.colSpan === 1) c.dataset.l = j[n]; }));
    });
  }

  /* ---------- kerangka ---------- */
  const NAV = {
    bsc: [["ringkasan", "Ringkasan"], ["peta", "Peta strategi"], ["kpi", "Capaian KPI"], ["pohon", "Pohon KPI"], ["inisiatif", "Inisiatif"], ["kalkulator", "Kalkulator"], ["ubah", "Ubah data"]],
    inm: [["ringkasan", "Ringkasan"], ["capaian", "13 indikator"], ["manajerial", "Wilayah manajerial"], ["tren", "Tren"], ["analisa", "Analisa"], ["input", "Input laporan"], ["rekap", "Rekap"]],
  };
  const NAMA = { bsc: "Dashboard BSC", inm: "Dashboard INM" };
  let papan = "bsc", laman = "ringkasan";

  App.draf.bsc = { ada: () => adaDraf, buang() {
    try { localStorage.removeItem(KUNCI); } catch (e) { /* tidak ada draf tersimpan */ }
    data = salin(ASAL); adaDraf = false; hitungUlang(); pilihan = null;
  } };

  function kerangka() {
    $("#nav").innerHTML = NAV[papan].map(([id, t]) => `<a href="#${papan}/${id}"${id === laman ? ' aria-current="page"' : ""}>${t}</a>`).join("");
    $("#nav").setAttribute("aria-label", "Fitur " + NAMA[papan]);
    $$("#saklar a").forEach((a) => (a.dataset.papan === papan ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    $("#catatan-rs").textContent = papan === "bsc" ? [data.rs.nama, data.rs.periode, data.rs.kelompok].filter(Boolean).join(", ") + ". " + data.rs.catatan : App.catatanInm();
    document.title = NAMA[papan] + " " + data.rs.nama;
    const d = App.draf[papan], pita = $("#pita-draf");
    pita.hidden = !d.ada();
    pita.innerHTML = '<span>Anda melihat draf yang hanya tersimpan di browser ini. Pengunjung lain belum melihatnya.</span><button class="tombol" type="button">Buang draf</button>';
    $("button", pita).onclick = () => {
      if (!confirm(`Buang semua perubahan di ${NAMA[papan]} dan kembali ke data yang terpasang?`)) return;
      d.buang(); hitungUlang(); tampil(); kabari("Draf dibuang.");
    };
  }

  /* ---------- pembuka bergaya kartu ---------- */
  // Satu bola = satu indikator. Bola terang sudah memenuhi standar.
  function molekul(el, daftar) {
    const n = daftar.length, emas = Math.PI * (3 - Math.sqrt(5));
    const titik = daftar.map((d, i) => { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * emas; return { d, v: [q * Math.cos(a), y, q * Math.sin(a)] }; });
    const susun = (ax, ay) => titik.map(({ d, v: [x, y, z] }) => {
        const x1 = x * Math.cos(ay) + z * Math.sin(ay), z1 = z * Math.cos(ay) - x * Math.sin(ay);
        const y1 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = z1 * Math.cos(ax) + y * Math.sin(ax);
        return { d, x: 300 + x1 * 245, y: 135 + y1 * 102, z: z2, r: 22 + z2 * 5 };
      }).sort((a, b) => a.z - b.z);
    const lukis = (ax, ay) => {
      const P = susun(ax, ay);
      const pasang = [];
      P.forEach((a, i) => P.map((b, j) => ({ b, j, w: Math.hypot(a.x - b.x, (a.y - b.y) * 2, (a.z - b.z) * 200) })).filter((q) => q.j !== i).sort((q, w) => q.w - w.w).slice(0, 3).forEach((q) => { if (i < q.j || !pasang.some((t) => t[0] === P[q.j] && t[1] === a)) pasang.push([a, q.b]); }));
      el.innerHTML = `<svg viewBox="22 0 556 270" role="img" aria-label="${daftar.filter((d) => d.ok).length} dari ${n} indikator memenuhi standar">
        <defs><radialGradient id="bg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#77777d"/><stop offset=".35" stop-color="#2b2b2f"/><stop offset="1" stop-color="#0c0c0e"/></radialGradient>
        <radialGradient id="bt" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f2ffd0"/><stop offset=".45" stop-color="#c4f25a"/><stop offset="1" stop-color="#8fbf22"/></radialGradient></defs>
        ${pasang.map(([a, b]) => `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke="#2a2a2e" stroke-width="${(3 + a.z + b.z).toFixed(1)}"/>`).join("")}
        ${P.map((p) => `<g><title>${aman(p.d.nama)}: ${p.d.ok === null ? "belum ada data" : p.d.ok ? "memenuhi standar" : "belum memenuhi standar"}</title><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" fill="url(#${p.d.ok ? "bt" : "bg"})"${p.d.ok === null ? ' opacity=".45"' : ""}/><text x="${p.x.toFixed(1)}" y="${(p.y + 5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="${p.d.ok ? "#232325" : "#fff"}">${aman(p.d.kode)}</text></g>`).join("")}</svg>`;
    };
    // Cari sudut awal yang paling sedikit menumpuk bola.
    let awal = [0.25, 0.4], jarak = 0;
    for (let ax = -0.8; ax <= 0.8; ax += 0.1) for (let ay = 0; ay < 6.2; ay += 0.1) {
      const P = susun(ax, ay);
      let m = Infinity;
      P.forEach((a, i) => { for (let j = i + 1; j < P.length; j++) m = Math.min(m, Math.hypot(a.x - P[j].x, a.y - P[j].y)); });
      if (m > jarak) { jarak = m; awal = [ax, ay]; }
    }
    lukis(awal[0], awal[1]);
    el.onpointermove = (e) => { const r = el.getBoundingClientRect(); lukis(awal[0] + ((e.clientY - r.top) / r.height - 0.5) * 0.7, awal[1] + ((e.clientX - r.left) / r.width - 0.5) * 1.6); };
    el.onpointerleave = () => lukis(awal[0], awal[1]);
  }

  function pembuka(o) {
    return `<section class="hero">
      <div class="hero-jaring"><div id="molekul"></div><p class="legenda"><span><i class="terang"></i>Memenuhi standar</span><span><i></i>Belum memenuhi</span></p></div>
      <div class="hero-teks"><h1>${o.judul}</h1><p class="sub">${o.sub}</p><p class="ket">${o.ket}</p></div>
      <div class="hero-ungu"><div class="ponsel"><div class="lubang"></div><h2>${o.ponselJudul}</h2>${o.ponsel}</div>
        <p class="stiker satu">${o.stiker1}</p><p class="stiker dua">${o.stiker2}</p></div>
    </section>`;
  }

  /* ---------- ringkasan ---------- */
  function ringkasan() {
    const t = hasil.perspektif.filter((p) => p.skor !== null);
    const lemah = t.length ? t.reduce((x, y) => (y.skor < x.skor ? y : x)) : null;
    isi.innerHTML = pembuka({
      judul: hasil.total === null ? "Belum ada skor" : "Skor " + angka(hasil.total, 1),
      sub: !lemah ? "Isi realisasi KPI di Ubah data" : lemah.warna === "hijau" ? "Semua perspektif yang dinilai hijau" : `${aman(lemah.nama)} masih ${lemah.warna}`,
      ket: `${hasil.total === null ? "" : status(hasil.warna, "Total " + KATA[hasil.warna].toLowerCase()) + " "}${aman(data.rs.nama)}, ${aman(data.rs.periode)}.${hasil.lengkap || !t.length ? "" : " Ada perspektif tanpa data, jadi skor belum lengkap."}`,
      ponselJudul: "Empat perspektif",
      ponsel: `<div class="palang">${hasil.perspektif.map((p) => `<div><span>${aman(p.nama)}</span><b>${angka(p.skor, 1)}</b><i><u style="width:${(p.skor || 0) / 1.2}%"></u></i></div>`).join("")}</div>`,
      stiker1: lemah ? "Terlemah: " + aman(lemah.nama) : "Belum ada data",
      stiker2: `${hasil.kpi.filter((k) => k.memenuhi === false).length} KPI belum memenuhi standar`,
    }) + tabelBelum();
    molekul($("#molekul"), hasil.kpi.map((k) => ({ kode: k.kode, nama: k.nama, ok: k.memenuhi })));
  }

  function tabelBelum() {
    const belum = hasil.kpi.filter((k) => k.memenuhi === false).sort((a, b) => a.capaian - b.capaian);
    return `<section>
        <h2>KPI yang belum memenuhi standar</h2>
        <p>Warna hijau berarti capaian minimal ${data.ambang.hijau}%, jadi KPI hijau pun bisa masih di luar targetnya.</p>
        ${belum.length ? `<div class="gulir"><table><thead><tr><th>KPI</th><th class="angka">Target</th><th class="angka">Realisasi</th><th class="angka">Capaian</th><th>Warna</th><th>Inisiatif</th></tr></thead><tbody>
        ${belum.map((k) => { const i = data.inisiatif.filter((x) => x.kpi === k.kode); return `<tr><th scope="row">${aman(k.nama)}${k.skor ? "" : '<span class="kecil">Pendukung, tidak masuk skor</span>'}</th><td class="angka">${tulisTarget(k)}</td><td class="angka">${angka(k.realisasi)}${satuan(k)}</td><td class="angka">${angka(k.capaian, 1)}%</td><td>${status(k.warna)}</td><td>${i.length ? i.map((x) => aman(x.program)).join("; ") : "Belum ada"}</td></tr>`; }).join("")}
        </tbody></table></div>` : "<p>Semua KPI yang punya data sudah memenuhi standar.</p>"}
      </section>`;
  }

  function halamanPeta() {
    const skorKpi = hasil.kpi.filter((k) => k.skor);
    if (!pilihan || !cari(pilihan) || !cari(pilihan).skor) {
      const c = skorKpi.filter((k) => k.capaian !== null).sort((a, b) => a.capaian - b.capaian)[0];
      pilihan = c ? c.kode : null;
    }
    isi.innerHTML = `
      <div class="pembuka">
        <h1>Peta strategi</h1>
        <p>Baca peta dari bawah ke atas. Lapisan bawah adalah fondasi yang mendorong lapisan di atasnya. Pilih satu KPI untuk melihat apa yang memengaruhinya dan apa dampaknya.</p>
      </div>
      <section aria-label="Peta strategi">
        <div class="peta" id="peta"><svg aria-hidden="true"></svg>
        ${hasil.perspektif.map((p) => `
          <div class="lapis">
            <div class="lapis-label"><h3>${aman(p.nama)}</h3>
              <div class="lapis-skor">${angka(p.skor, 1)} ${status(p.warna)}</div></div>
            <div class="simpul-baris">${skorKpi.filter((k) => k.perspektif === p.id).map((k) => `
              <button type="button" class="simpul" data-kode="${aman(k.kode)}">
                <b>${aman(k.nama)}</b>
                <span class="kecil">Target ${tulisTarget(k)}</span>
                <span class="simpul-angka"><span>${k.realisasi == null ? "" : angka(k.realisasi) + satuan(k)}</span>${status(k.warna, k.capaian === null ? "" : angka(k.capaian, 1) + "%")}</span>
              </button>`).join("")}</div>
          </div>`).join("")}
        </div>
        <div class="jalur" id="jalur" aria-live="polite"></div>
      </section>`;
    $$(".simpul").forEach((b) => (b.onclick = () => { pilihan = b.dataset.kode; sorot(); }));
    sorot();
  }

  function telusur(kode) {
    const simpul = new Set([kode]), panah = new Set();
    const jalan = (x, asal, tuju, lihat) => data.panah.forEach((p) => {
      if (p[asal] !== x || lihat.has(p)) return;
      lihat.add(p); panah.add(p); simpul.add(p[tuju]); jalan(p[tuju], asal, tuju, lihat);
    });
    jalan(kode, "dari", "ke", new Set());
    jalan(kode, "ke", "dari", new Set());
    return { simpul, panah };
  }

  function sorot() {
    const peta = $("#peta");
    if (!peta) return;
    const t = pilihan ? telusur(pilihan) : { simpul: new Set(), panah: new Set() };
    $$(".simpul", peta).forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.kode === pilihan));
      b.classList.toggle("redup", !!pilihan && !t.simpul.has(b.dataset.kode));
    });
    const kotak = peta.getBoundingClientRect();
    const letak = {};
    $$(".simpul", peta).forEach((b) => {
      const r = b.getBoundingClientRect();
      letak[b.dataset.kode] = { x: r.left - kotak.left + r.width / 2, atas: r.top - kotak.top, bawah: r.bottom - kotak.top, l: r.width };
    });
    const gambar = (p, aktif) => {
      const a = letak[p.dari], b = letak[p.ke];
      if (!a || !b || a.atas <= b.bawah) return "";
      const keluar = data.panah.filter((q) => q.dari === p.dari && letak[q.ke]), masuk = data.panah.filter((q) => q.ke === p.ke && letak[q.dari]);
      const geser = (arr, l) => (arr.indexOf(p) - (arr.length - 1) / 2) * Math.min(28, l / (arr.length + 1));
      const x1 = a.x + geser(keluar, a.l), x2 = b.x + geser(masuk, b.l), y1 = a.atas, y2 = b.bawah + 9;
      // garis lurus naik sampai dekat tujuan, lalu berbelok di celah antarlapis
      const lk = Math.min(56, (y1 - y2) / 2);
      const d = `M${x1} ${y1}C${x1} ${y1 - lk} ${x2} ${y2 + lk} ${x2} ${y2}`;
      const w = aktif ? "#232325" : "#8a84a0";
      return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${aktif ? 7 : 4}"/><path d="${d}" fill="none" stroke="${w}" stroke-width="${aktif ? 3 : 2}"/><path d="M${x2} ${y2 - 8}l6 10h-12z" fill="${w}" stroke="#fff" stroke-width="1"/>`;
    };
    $("svg", peta).innerHTML = data.panah.filter((p) => !t.panah.has(p)).map((p) => gambar(p, false)).join("") + data.panah.filter((p) => t.panah.has(p)).map((p) => gambar(p, true)).join("");

    const k = pilihan && cari(pilihan);
    const urut = data.perspektif.map((p) => p.id);
    const daftar = Array.from(t.panah).filter((p) => cari(p.dari) && cari(p.ke))
      .sort((a, b) => urut.indexOf(cari(b.dari).perspektif) - urut.indexOf(cari(a.dari).perspektif));
    $("#jalur").innerHTML = k ? `<h3>Jalur ${aman(k.nama)}</h3>${daftar.length ? `<ul>${daftar.map((p) => `<li><b>${aman(cari(p.dari).nama)} ke ${aman(cari(p.ke).nama)}.</b> ${aman(p.alasan)}</li>`).join("")}</ul>` : "<p>KPI ini belum terhubung ke KPI lain di peta strategi.</p>"}` : "";
  }

  /* ---------- capaian KPI ---------- */
  const saring = { warna: "", peran: "" };
  function halamanKpi() {
    const opsi = (o, v) => o.map(([n, t]) => `<option value="${n}"${n === v ? " selected" : ""}>${t}</option>`).join("");
    isi.innerHTML = `
      <div class="pembuka"><h1>Capaian KPI</h1><p>Semua KPI diubah ke persen agar bisa dibandingkan. Garis tegak pada batang menandai 100%, yaitu tepat sesuai target.</p></div>
      <div class="saring">
        <label>Warna<select id="s-warna">${opsi([["", "Semua warna"], ["hijau", "Hijau"], ["kuning", "Kuning"], ["merah", "Merah"], ["kosong", "Belum ada data"]], saring.warna)}</select></label>
        <label>Peran indikator<select id="s-peran">${opsi([["", "Lead dan lag"], ["lead", "Lead (pendorong)"], ["lag", "Lag (hasil)"]], saring.peran)}</select></label>
      </div><div id="daftar-kpi"></div>`;
    const lukis = () => {
      const lolos = hasil.kpi.filter((k) => (!saring.warna || k.warna === saring.warna) && (!saring.peran || k.peran === saring.peran));
      $("#daftar-kpi").innerHTML = hasil.perspektif.map((p) => {
        const ks = lolos.filter((k) => k.perspektif === p.id);
        return !ks.length ? "" : `<section class="blok-kpi">
          <div class="blok-judul"><h2>${aman(p.nama)}</h2><span>Skor ${angka(p.skor, 1)}</span>${status(p.warna)}</div>
          <p>${aman(p.tanya)}</p>
          <div class="gulir"><table><thead><tr><th>KPI</th><th class="angka">Target</th><th class="angka">Realisasi</th><th>Capaian</th><th>Warna</th><th>Standar</th><th>Peran</th></tr></thead><tbody>
          ${ks.map((k) => `<tr><th scope="row">${aman(k.nama)}
              ${k.skor ? "" : '<span class="kecil">Pendukung, tidak masuk skor</span>'}${k.periode ? `<span class="kecil">${aman(k.periode)}</span>` : ""}
              <details class="rinci"><summary>Rumus dan sumber</summary><dl><div><dt>Rumus</dt><dd>${aman(k.rumus) || "Belum diisi"}</dd></div><div><dt>Acuan target</dt><dd>${aman(k.acuan) || "Belum diisi"}</dd></div><div><dt>Pemilik data</dt><dd>${aman(k.sumber) || "Belum diisi"}</dd></div></dl></details></th>
            <td class="angka">${tulisTarget(k)}</td><td class="angka">${k.realisasi == null ? "–" : angka(k.realisasi) + satuan(k)}</td>
            <td>${k.capaian === null ? "–" : `<div>${angka(k.capaian, 1)}%<div class="batang" title="${aman(k.nama)}: ${angka(k.capaian, 1)}% dari target"><i class="b-${k.warna}" style="width:${k.capaian / 1.2}%"></i></div></div>`}</td>
            <td>${status(k.warna)}</td><td>${k.memenuhi === null ? "–" : k.memenuhi ? "Memenuhi" : "Belum memenuhi"}</td><td>${k.peran === "lead" ? "Lead" : "Lag"}</td></tr>`).join("")}
          </tbody></table></div></section>`;
      }).join("") || '<p class="blok-kpi">Tidak ada KPI dengan saringan ini. Pilih "Semua warna" untuk melihat semuanya.</p>';
      labeli();
    };
    $("#s-warna").onchange = (e) => { saring.warna = e.target.value; lukis(); };
    $("#s-peran").onchange = (e) => { saring.peran = e.target.value; lukis(); };
    lukis();
  }

  /* ---------- pohon ---------- */
  function halamanPohon() {
    const node = (n) => {
      const t = `${aman(n.nama)}<span class="kecil">${n.rumus ? aman(n.rumus) + ". " : ""}${aman(n.unit)}</span>`;
      return n.anak && n.anak.length ? `<details open><summary>${t}</summary><div>${n.anak.map(node).join("")}</div></details>` : `<div class="daun">${t}</div>`;
    };
    isi.innerHTML = `<div class="pembuka"><h1>Pohon KPI</h1><p>Satu KPI dipecah sesuai rumusnya sampai setiap bagian punya unit penanggung jawab. Klik cabang untuk membuka atau menutupnya.</p></div>${data.pohon.map((n) => `<div class="pohon">${node(n)}</div>`).join("")}`;
  }

  /* ---------- inisiatif ---------- */
  function halamanInisiatif() {
    const perlu = hasil.kpi.filter((k) => k.skor && (k.warna === "kuning" || k.warna === "merah") && !data.inisiatif.some((i) => i.kpi === k.kode));
    const ada = data.inisiatif.map((i) => ({ i, k: cari(i.kpi) })).filter((x) => x.k).sort((a, b) => (a.k.capaian == null ? 999 : a.k.capaian) - (b.k.capaian == null ? 999 : b.k.capaian));
    isi.innerHTML = `
      <div class="pembuka"><h1>Inisiatif perbaikan</h1><p>${perlu.length ? "KPI kuning atau merah berikut belum punya inisiatif: " + perlu.map((k) => aman(k.nama)).join(", ") + '. Tambahkan di <a href="#bsc/ubah">Ubah data</a>.' : "Setiap KPI kuning dan merah yang masuk skor sudah punya inisiatif."}</p></div>
      <div class="gulir"><table><thead><tr><th>KPI</th><th>Warna</th><th>Penyebab yang diduga</th><th>Inisiatif</th><th>Referensi penelitian</th><th>Penanggung jawab</th><th>Waktu</th></tr></thead><tbody>
      ${ada.map(({ i, k }) => `<tr><th scope="row">${aman(k.nama)}</th><td>${status(k.warna)}</td><td>${aman(i.penyebab)}</td><td>${aman(i.program)}</td><td>${aman(i.referensi) || '<span class="s-kosong">Belum diisi</span>'}</td><td>${aman(i.pj)}</td><td>${aman(i.waktu)}</td></tr>`).join("") || '<tr><td colspan="7">Belum ada inisiatif.</td></tr>'}
      </tbody></table></div>`;
  }

  /* ---------- kalkulator ---------- */
  const ALAT = [
    { judul: "Efisiensi tempat tidur", ket: "Contoh awal: RSUD \"X\" triwulan III, Modul P4 h.5. Batas ideal memakai Depkes RI 2005.",
      masukan: [["tt", "Jumlah tempat tidur", 100], ["hari", "Hari dalam periode", 92], ["hp", "Hari perawatan", 6900], ["keluar", "Pasien keluar (hidup + mati)", 1500], ["ld", "Jumlah lama dirawat", 6750]],
      hitung: (v) => [["BOR", (v.hp / (v.tt * v.hari)) * 100, "%", 60, 85], ["AvLOS", v.ld / v.keluar, " hari", 6, 9], ["TOI", (v.tt * v.hari - v.hp) / v.keluar, " hari", 1, 3], ["BTO setara setahun", ((v.keluar / v.tt) * 365) / v.hari, " kali", 40, 50]] },
    { judul: "Kepuasan dan waktu tunggu", ket: "Contoh awal: RSUD \"X\" triwulan III, Modul P4 h.3.",
      masukan: [["unsur", "Rata-rata 9 unsur survei (1–4)", 3.2], ["cepat", "Pasien menunggu ≤ 60 menit", 316], ["obs", "Pasien diobservasi", 400]],
      hitung: (v) => [["IKM", v.unsur * 25, "", 76.61, null], ["Kepatuhan waktu tunggu", (v.cepat / v.obs) * 100, "%", 80, null]] },
    { judul: "Sumber daya manusia", ket: "Contoh awal: RSUD \"X\" tahun 2025, Modul P5 h.6.",
      masukan: [["awal", "Karyawan awal tahun", 420], ["akhir", "Karyawan akhir tahun", 440], ["out", "Karyawan keluar", 52], ["latih", "Karyawan dengan pelatihan ≥ 20 jam", 230], ["jam", "Total jam pelatihan", 6160]],
      hitung: (v) => [["Turnover", (v.out / ((v.awal + v.akhir) / 2)) * 100, "%", 5, 10], ["Cakupan pelatihan ≥ 20 jam", (v.latih / v.akhir) * 100, "%", 60, null], ["Rata-rata jam pelatihan", v.jam / v.akhir, " jam", 20, null]] },
    { judul: "POBO", ket: "Isi dari laporan keuangan atau RBA. Batas 80% mengikuti contoh Modul P6 h.3.",
      masukan: [["pend", "Pendapatan operasional (Rp)", ""], ["biaya", "Biaya operasional (Rp)", ""]],
      hitung: (v) => [["POBO", (v.pend / v.biaya) * 100, "%", 80, null]] },
  ];
  function halamanKalkulator() {
    isi.innerHTML = `<div class="pembuka"><h1>Kalkulator KPI</h1><p>Hitung KPI dari data mentah, lalu masukkan hasilnya sebagai realisasi di <a href="#bsc/ubah">Ubah data</a>. Angka di halaman ini tidak mengubah dashboard.</p></div>
      ${ALAT.map((a, n) => `<section data-n="${n}"><h2>${a.judul}</h2><p>${aman(a.ket)}</p><div class="kisi">${a.masukan.map(([id, l, x]) => `<label>${l}<input type="number" step="any" min="0" inputmode="decimal" data-id="${id}" value="${x}"></label>`).join("")}</div><dl class="hasil" aria-live="polite"></dl></section>`).join("")}`;
    $$("section[data-n]").forEach((s) => {
      const a = ALAT[+s.dataset.n];
      const hit = () => {
        const v = {};
        $$("input", s).forEach((i) => (v[i.dataset.id] = i.value === "" ? NaN : +i.value));
        $("dl", s).innerHTML = a.hitung(v).map(([n, x, u, lo, hi]) => {
          const ok = Number.isFinite(x);
          const pas = ok && x >= lo && (hi === null || x <= hi);
          return `<div><dt>${n}</dt><dd>${ok ? angka(x, n === "TOI" ? 2 : 1) + u : "–"}<span class="kecil">${ok ? (pas ? "Memenuhi" : x < lo ? "Di bawah" : "Di atas") + " acuan " : "Lengkapi angka di atas. Acuan "}${hi === null ? "≥ " + angka(lo) : angka(lo) + "–" + angka(hi)}${u}</span></dd></div>`;
        }).join("");
      };
      s.oninput = hit; hit();
    });
  }

  /* ---------- ubah data ---------- */
  const BARU = "__baru";
  let kpiAktif = null, iniAktif = 0;
  const teks = (n, l, v, k) => `<label${k || ""}>${l}<input name="${n}" value="${aman(v)}"></label>`;
  const bil = (n, l, v) => `<label data-b="${n}">${l}<input name="${n}" type="number" step="any" inputmode="decimal" value="${v == null ? "" : v}"></label>`;
  const pilih = (n, l, o, v) => `<label>${l}<select name="${n}">${o.map(([a, t]) => `<option value="${aman(a)}"${a === v ? " selected" : ""}>${aman(t)}</option>`).join("")}</select></label>`;

  function halamanUbah() {
    if (kpiAktif !== BARU && !data.kpi.some((k) => k.kode === kpiAktif)) kpiAktif = data.kpi.length ? data.kpi[0].kode : BARU;
    if (iniAktif !== BARU && !data.inisiatif[iniAktif]) iniAktif = data.inisiatif.length ? 0 : BARU;
    const k = data.kpi.find((x) => x.kode === kpiAktif) || { kode: "", perspektif: "K", sasaran: "", nama: "", jenis: "besar", satuan: "%", skor: true, peran: "lead", rumus: "", acuan: "", sumber: "", periode: "" };
    const i = data.inisiatif[iniAktif] || { kpi: data.kpi.length ? data.kpi[0].kode : "", penyebab: "", program: "", referensi: "", pj: "", waktu: "" };
    const daftarKpi = data.kpi.map((x) => [x.kode, x.kode + " " + x.nama]);
    isi.innerHTML = `
      <div class="pembuka"><h1>Ubah data</h1><p>Perubahan tersimpan sebagai draf di browser ini. Agar semua orang melihatnya, unduh data.js, timpa file data/data.js di repositori GitHub, lalu Netlify memperbarui situs otomatis. Data INM diubah terpisah di Dashboard INM.</p>
        <div class="aksi"><button class="tombol utama" type="button" id="unduh">Unduh data.js</button></div></div>
      <section><h2>Identitas</h2><form id="f-rs"><div class="kisi">${teks("nama", "Nama rumah sakit", data.rs.nama)}${teks("periode", "Periode", data.rs.periode)}${teks("kelompok", "Nama kelompok", data.rs.kelompok)}${teks("catatan", "Catatan data", data.rs.catatan, ' class="lebar"')}</div><div class="aksi"><button class="tombol utama">Simpan identitas</button></div></form></section>
      <section><h2>KPI</h2><form id="f-kpi" novalidate><div class="kisi"><label class="lebar">KPI yang diubah<select id="p-kpi">${daftarKpi.concat([[BARU, "Tambah KPI baru"]]).map(([a, t]) => `<option value="${aman(a)}"${a === kpiAktif ? " selected" : ""}>${aman(t)}</option>`).join("")}</select></label>
        ${k.dariInm ? `<p class="kunci-inm">Realisasi diambil dari INM ${aman(k.dariInm)}. Ubah di <a href="#inm/input">Input laporan</a>.</p><input type="hidden" name="realisasi" value="${k.realisasi == null ? "" : k.realisasi}">` : bil("realisasi", "Realisasi", k.realisasi)}${bil("target", "Target", k.target)}${bil("min", "Batas bawah", k.min)}${bil("max", "Batas atas", k.max)}${teks("satuan", "Satuan", k.satuan)}
        ${pilih("jenis", "Arah yang baik", [["besar", "Makin besar makin baik"], ["kecil", "Makin kecil makin baik"], ["rentang", "Harus di dalam rentang"]], k.jenis)}
        ${teks("kode", "Kode", k.kode)}${teks("nama", "Nama KPI", k.nama)}${teks("sasaran", "Sasaran strategis", k.sasaran)}
        ${pilih("perspektif", "Perspektif", data.perspektif.map((p) => [p.id, p.nama]), k.perspektif)}${pilih("peran", "Peran", [["lead", "Lead (pendorong)"], ["lag", "Lag (hasil)"]], k.peran)}
        ${teks("sumber", "Pemilik data", k.sumber)}${teks("periode", "Periode khusus (bila berbeda)", k.periode)}${teks("rumus", "Rumus", k.rumus, ' class="lebar"')}${teks("acuan", "Acuan target", k.acuan, ' class="lebar"')}
        <label class="centang lebar"><input type="checkbox" name="skor"${k.skor ? " checked" : ""}>Hitung KPI ini dalam skor dan tampilkan di peta strategi</label></div>
        <p class="galat" role="alert"></p><div class="aksi"><button class="tombol utama">Simpan KPI</button>${kpiAktif === BARU ? "" : '<button class="tombol hapus" type="button" id="h-kpi">Hapus KPI</button>'}</div></form></section>
      <section><h2>Inisiatif</h2><form id="f-ini" novalidate><div class="kisi"><label class="lebar">Inisiatif yang diubah<select id="p-ini">${data.inisiatif.map((x, n) => `<option value="${n}"${n === iniAktif ? " selected" : ""}>${aman(x.kpi + " " + x.program)}</option>`).join("")}<option value="${BARU}"${iniAktif === BARU ? " selected" : ""}>Tambah inisiatif baru</option></select></label>
        ${pilih("kpi", "KPI yang dituju", daftarKpi, i.kpi)}${teks("pj", "Penanggung jawab", i.pj)}${teks("waktu", "Waktu pelaksanaan", i.waktu)}${teks("program", "Inisiatif", i.program, ' class="lebar"')}${teks("penyebab", "Penyebab yang diduga", i.penyebab, ' class="lebar"')}${teks("referensi", "Referensi penelitian", i.referensi, ' class="lebar"')}</div>
        <p class="galat" role="alert"></p><div class="aksi"><button class="tombol utama">Simpan inisiatif</button>${iniAktif === BARU ? "" : '<button class="tombol hapus" type="button" id="h-ini">Hapus inisiatif</button>'}</div></form></section>
      <section><h2>Panah peta strategi dan pohon KPI</h2><p>Dua bagian ini diubah langsung di file data/data.js, pada bagian "panah" dan "pohon".</p></section>`;

    const nilaiForm = (f) => Object.fromEntries(Array.from(new FormData(f), ([a, b]) => [a, b.trim()]));
    $("#unduh").onclick = () => {
      const a = document.createElement("a");
      const alamat = URL.createObjectURL(new Blob(["window.DATA_BSC = " + JSON.stringify(data, null, 2) + ";\n"], { type: "text/javascript" }));
      a.href = alamat; a.download = "data.js"; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(alamat), 2000);
      kabari("data.js diunduh. Timpa file data/data.js di repositori.");
    };
    $("#f-rs").onsubmit = (e) => { e.preventDefault(); Object.assign(data.rs, nilaiForm(e.target)); simpan("Identitas disimpan."); };
    $("#p-kpi").onchange = (e) => { kpiAktif = e.target.value; halamanUbah(); $("#p-kpi").focus(); };
    $("#p-ini").onchange = (e) => { iniAktif = e.target.value === BARU ? BARU : +e.target.value; halamanUbah(); $("#p-ini").focus(); };

    const fk = $("#f-kpi");
    const atur = () => { const r = fk.jenis.value === "rentang"; $('[data-b="target"]').hidden = r; $('[data-b="min"]').hidden = $('[data-b="max"]').hidden = !r; };
    fk.jenis.onchange = atur; atur();
    fk.onsubmit = (e) => {
      e.preventDefault();
      const v = nilaiForm(fk), g = $(".galat", fk);
      const num = (n) => (v[n] === "" ? null : +v[n]);
      const lama = kpiAktif;
      g.textContent =
        ["realisasi", "target", "min", "max"].some((n) => fk[n].validity.badInput) ? "Isi kolom angka dengan angka saja." :
        !v.kode || !v.nama ? "Isi kode dan nama KPI." :
        data.kpi.some((x) => x.kode === v.kode && x.kode !== lama) ? `Kode ${v.kode} sudah dipakai. Gunakan kode lain.` :
        v.jenis === "rentang" ? (num("min") === null || num("max") === null ? "Isi batas bawah dan batas atas." : num("min") > num("max") ? "Batas bawah harus lebih kecil dari batas atas." : "") :
        num("target") === null ? "Isi target KPI." : v.jenis === "besar" && num("target") <= 0 ? "Target harus lebih dari 0." : "";
      if (g.textContent) return;
      const r = v.jenis === "rentang";
      const baru = { kode: v.kode, perspektif: v.perspektif, sasaran: v.sasaran, nama: v.nama, jenis: v.jenis, target: r ? null : num("target"), min: r ? num("min") : null, max: r ? num("max") : null, realisasi: num("realisasi"), satuan: v.satuan, skor: fk.skor.checked, peran: v.peran, rumus: v.rumus, acuan: v.acuan, sumber: v.sumber, periode: v.periode };
      if (k.dariInm) baru.dariInm = k.dariInm;
      if (lama === BARU) data.kpi.push(baru);
      else {
        data.kpi[data.kpi.findIndex((x) => x.kode === lama)] = baru;
        data.panah.forEach((p) => { if (p.dari === lama) p.dari = v.kode; if (p.ke === lama) p.ke = v.kode; });
        data.inisiatif.forEach((x) => { if (x.kpi === lama) x.kpi = v.kode; });
      }
      kpiAktif = v.kode;
      simpan(`${v.nama} disimpan. Skor total sekarang ${angka(H.nilai(terhubung(data)).total, 1)}.`);
      halamanUbah();
    };
    if ($("#h-kpi")) $("#h-kpi").onclick = () => {
      if (!confirm(`Hapus ${k.nama} beserta panah dan inisiatifnya? Jangan menghapus KPI hanya karena warnanya merah.`)) return;
      data.kpi = data.kpi.filter((x) => x.kode !== k.kode);
      data.panah = data.panah.filter((p) => p.dari !== k.kode && p.ke !== k.kode);
      data.inisiatif = data.inisiatif.filter((x) => x.kpi !== k.kode);
      kpiAktif = null; simpan(`${k.nama} dihapus.`); halamanUbah();
    };
    const fi = $("#f-ini");
    fi.onsubmit = (e) => {
      e.preventDefault();
      const v = nilaiForm(fi), g = $(".galat", fi);
      g.textContent = !v.kpi ? "Tambahkan KPI lebih dulu." : !v.program || !v.pj || !v.waktu ? "Isi inisiatif, penanggung jawab, dan waktu pelaksanaan." : "";
      if (g.textContent) return;
      if (iniAktif === BARU) iniAktif = data.inisiatif.push(v) - 1; else data.inisiatif[iniAktif] = v;
      simpan("Inisiatif disimpan."); halamanUbah();
    };
    if ($("#h-ini")) $("#h-ini").onclick = () => {
      if (!confirm("Hapus inisiatif ini?")) return;
      data.inisiatif.splice(iniAktif, 1); iniAktif = 0; simpan("Inisiatif dihapus."); halamanUbah();
    };
  }

  /* ---------- navigasi ---------- */
  Object.assign(App.halaman.bsc, { ringkasan, peta: halamanPeta, kpi: halamanKpi, pohon: halamanPohon, inisiatif: halamanInisiatif, kalkulator: halamanKalkulator, ubah: halamanUbah });
  function tampil() {
    const [p, l] = location.hash.slice(1).split("/");
    papan = p === "inm" ? "inm" : "bsc";
    laman = App.halaman[papan][l] ? l : "ringkasan";
    kerangka();
    isi.className = "papan-" + papan;
    App.halaman[papan][laman]();
    labeli();
    const aktif = $("#nav [aria-current]"), nav = $("#nav");
    nav.scrollLeft = aktif.offsetLeft - nav.offsetLeft - 16;
  }
  Object.assign(App, { $, $$, aman, angka, salin, status, KATA, isi, kabari, kerangka, tampil, labeli, molekul, pembuka, hitungUlang });
  window.addEventListener("hashchange", () => {
    if (location.hash === "#isi") return;
    tampil(); window.scrollTo(0, 0); isi.focus({ preventScroll: true });
  });
  let tunda;
  window.addEventListener("resize", () => { cancelAnimationFrame(tunda); tunda = requestAnimationFrame(sorot); });
  document.addEventListener("DOMContentLoaded", () => {
    hitungUlang();
    tampil();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sorot);
  });
})();
