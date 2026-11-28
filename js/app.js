/* Finisin — tampilan aplikasi */
(function () {
  'use strict';
  const cfg = window.FINISIN_CONFIG || {};
  const APP = cfg.appName || 'Finisin';
  const TAG1 = "It's my running era ✨";
  const TAG2 = 'Start boleh pelan, yang penting finisin.';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const { HARI, HARI3, BLN, DIST, key, pd, addD, diffD, fmt, nf, mmss, hms, parseTime } = Plan;
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  let TODAY = today();
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const wdi = d => (d.getDay() + 6) % 7;
  const PHASE_LV = { Fondasi: 0, Membangun: 1, Spesifik: 2, Puncak: 2, Taper: 1, Lomba: 1, 'Tes akhir': 1 };

  /* ---------- data ---------- */
  let plan = null, planKey = '';
  const prof = () => Store.data && Store.data.profile;
  function getPlan() { const p = prof(); if (!p) return null; const k = JSON.stringify(p); if (k !== planKey) { planKey = k; plan = Plan.generate(p); } return plan; }
  const doneMap = () => (Store.data && Store.data.done) || {};
  const logMap = () => (Store.data && Store.data.logs) || {};
  const isRunK = k => k === 'run' || k === 'long' || k === 'q' || k === 'test' || k === 'race';
  const curWeekIdx = () => { const P = getPlan(); return clamp(Math.floor(diffD(TODAY, P.start) / 7), 0, P.N - 1); };
  const itemKm = (it, d) => { const l = logMap()[key(d)]; return l && l.km != null && isRunK(it.k) ? Number(l.km) : (it.km || 0); };
  const weekDone = wk => {
    let a = 0; const L = logMap();
    for (const x of wk.days) {
      const runs = x.items.filter(it => isRunK(it.k));
      if (runs.length) { for (const it of runs) if (doneMap()[it.id]) a += itemKm(it, x.d); }
      else { const lg = L[key(x.d)]; if (lg && lg.km) a += Number(lg.km) || 0; } // lari di luar jadwal tetap dihitung
    }
    return Math.round(a * 10) / 10;
  };

  /* ---------- layar ---------- */
  function showScreen(n) {
    $('#boot').hidden = n !== 'boot'; $('#landing').hidden = n !== 'landing'; $('#wizard').hidden = n !== 'wizard';
    $('#app').hidden = n !== 'app'; $('#tabs').hidden = n !== 'app';
    if (n !== 'app') $('#timer').classList.remove('show');
  }
  let wizardOpen = false;
  function route() {
    if (!Store.ready) { showScreen('boot'); return; }
    if (wizardOpen) { showScreen('wizard'); return; }
    if (!prof()) {
      if (Store.mode === 'cloud') { openWizard(true); return; }
      showScreen('landing'); renderLanding(); return;
    }
    showScreen('app'); renderApp();
  }

  /* ---------- landing ---------- */
  const GSVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; if (!$('#app').hidden) renderProfile(); });
  function renderLanding() {
    const can = Store.loginAvailable();
    $('#landing').innerHTML = `<div class="hero"><div class="in">
      <div class="logo"><i>F</i>${esc(APP)}</div>
      <div class="bibbig"><div class="no">${esc(APP.toUpperCase())}</div><div class="tg">${esc(TAG1)}</div></div>
    </div></div>
    <div class="land">
      <h1>${esc(TAG2)}</h1>
      <p class="muted">Isi tujuanmu, dari 5K sampai maraton, dan ${esc(APP)} menyusun jadwal lari plus latihan kekuatan yang pas dengan hari, jam, dan kondisimu.</p>
      ${Store.error ? `<div class="banner err">${esc(Store.error)}</div>` : ''}
      <div class="feat">
        <div><b class="n">1</b><span><b>Jadwal sesuai kamu.</b> Jarak lomba, tanggal, hari & jam latihan, sampai jadwal liburan. Jadwal langsung jadi.</span></div>
        <div><b class="n">2</b><span><b>Lari + latihan kekuatan.</b> Panduan gerakan dengan animasi 3D, levelnya naik mengikuti fase latihan.</span></div>
        <div><b class="n">3</b><span><b>Pantau progres.</b> Centang sesi, catat jarak & waktu, lihat grafik mingguanmu.</span></div>
      </div>
      <div class="stack-btn">
        ${can ? `<button class="btn full gbtn" data-act="login" ${Store.busy ? 'disabled' : ''}>${GSVG}<span>${Store.busy ? 'Membuka login…' : 'Masuk dengan Google'}</span></button>` : ''}
        <button class="btn full ${can ? 'ghost' : 'red'}" data-act="guest">${can ? 'Coba tanpa akun' : 'Mulai sekarang'}</button>
      </div>
      <p class="small muted" style="margin-top:12px">${can ? 'Masuk dengan Google supaya jadwal & progresmu tersimpan di akun dan bisa dibuka dari HP mana pun. Tanpa akun, data hanya tersimpan di perangkat ini.' : 'Data tersimpan di perangkat ini.'}</p>
      ${deferredInstall ? '<button class="btn full ghost" data-act="install" style="margin-top:6px">Pasang di Home Screen</button>' : ''}
      <p class="small muted">Pakai di iPhone: buka di Safari → tombol Share → <b>Add to Home Screen</b>.</p>
    </div>`;
  }

  /* ---------- wizard ---------- */
  let wz = null, wzStep = 0, wzNew = true, wzErr = '';
  const STEPS = ['Tujuan', 'Kondisi sekarang', 'Jadwal lari', 'Latihan lain', 'Libur & cek'];
  function openWizard(isNew) {
    const base = prof() ? JSON.parse(JSON.stringify(prof())) : Plan.defaultProfile(TODAY);
    if (!prof() && Store.user && Store.user.name) base.name = Store.user.name.split(' ')[0];
    if (!prof()) base.start = key(TODAY);
    wz = base; wzStep = 0; wzNew = isNew; wzErr = ''; wizardOpen = true;
    showScreen('wizard'); renderWizard(); window.scrollTo(0, 0);
  }
  const getP = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  const setP = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
  const inp = (f, type, extra = '') => `<input type="${type}" data-f="${f}" value="${esc(getP(wz, f) ?? '')}" ${extra}>`;
  const chips = (f, opts, multi, disabled = []) => { const v = getP(wz, f); return `<div class="chips">${opts.map(([val, lab]) => { const on = multi ? (v || []).includes(val) : v === val; return `<button type="button" class="chip${on ? ' on' : ''}" data-chip="${f}" data-val="${esc(JSON.stringify(val))}" ${multi ? 'data-multi="1"' : ''} ${disabled.includes(val) ? 'disabled style="opacity:.35"' : ''} aria-pressed="${on}">${esc(lab)}</button>`; }).join('')}</div>`; };
  const seg = (f, opts) => { const v = getP(wz, f); return `<div class="seg">${opts.map(([val, lab]) => `<button type="button" class="${v === val ? 'on' : ''}" data-chip="${f}" data-val="${esc(JSON.stringify(val))}">${esc(lab)}</button>`).join('')}</div>`; };
  const DAYS = HARI.map((h, i) => [i, HARI3[i]]);
  function wizardStepHTML() {
    const g = wz.goal, s = wz.schedule;
    if (wzStep === 0) return `
      <div class="field"><label>Nama panggilan</label>${inp('name', 'text', 'placeholder="contoh: Bro" autocomplete="given-name"')}</div>
      <div class="field"><span class="lbl">Tujuanmu</span>${seg('goal.type', [['race', 'Ikut lomba'], ['fitness', 'Tanpa lomba']])}</div>
      <div class="field"><span class="lbl">Jarak target</span>${chips('goal.dist', [['5k', '5K'], ['10k', '10K'], ['21k', 'Half · 21K'], ['42k', 'Full · 42K']])}</div>
      ${g.type === 'race' ? `<div class="field"><label>Nama lomba (opsional)</label>${inp('goal.raceName', 'text', 'placeholder="contoh: Jakarta International Marathon"')}</div>
      <div class="field"><label>Tanggal lomba</label>${inp('goal.raceDate', 'date')}</div>`
        : `<div class="field"><label>Lama program</label><select data-f="goal.weeks" data-num="1">${[6, 8, 10, 12, 16, 20, 24].map(w => `<option value="${w}" ${Number(g.weeks) === w ? 'selected' : ''}>${w} minggu</option>`).join('')}</select><div class="hint">Di minggu terakhir kamu tes lari sejauh jarak target.</div></div>`}
      <div class="field"><label>Target waktu (opsional)</label>${inp('goal.target', 'text', 'placeholder="jj:mm:dd, contoh 2:55:00" inputmode="numeric"')}<div class="hint">Kosongkan kalau targetnya yang penting finis.</div></div>`;
    if (wzStep === 1) return `
      <div class="field"><label>Mulai program</label>${inp('start', 'date')}<div class="hint">Jadwal dihitung dari Senin di minggu ini.</div></div>
      <div class="row2"><div class="field"><label>Lari terjauh 1 bulan terakhir (km)</label>${inp('level.longest', 'number', 'step="0.5" min="0" inputmode="decimal" data-num="1"')}</div>
      <div class="field"><label>Rata-rata km per minggu</label>${inp('level.weekly', 'number', 'step="0.5" min="0" inputmode="decimal" data-num="1"')}</div></div>
      <div class="hint" style="margin-top:-6px">Belum pernah lari? Isi 1–2 km dan 0 km per minggu. Jadwal dimulai dari jalan-lari.</div>
      <div class="row2"><div class="field"><label>Waktu 5K terbaru (opsional)</label>${inp('level.fiveK', 'text', 'placeholder="mm:dd, contoh 38:32" inputmode="numeric"')}</div>
      <div class="field"><label>Usia (opsional)</label>${inp('level.age', 'number', 'min="10" max="90" inputmode="numeric" data-num="1"')}</div></div>
      <div class="hint">Waktu 5K dipakai untuk menghitung pace latihan & perkiraan waktu finis. Usia untuk zona detak jantung.</div>`;
    if (wzStep === 2) {
      const need = Number(s.runs) - 1;
      return `
      <div class="field"><span class="lbl">Berapa kali lari per minggu?</span>${seg('schedule.runs', [[3, '3× (disarankan pemula)'], [4, '4×']])}</div>
      <div class="field"><span class="lbl">Hari long run (lari paling jauh)</span>${chips('schedule.longDay', DAYS, false)}</div>
      <div class="row2"><div class="field"><label>Jam long run</label>${inp('schedule.longTime', 'time')}</div><div class="field"><label>Tempat long run (opsional)</label>${inp('schedule.longPlace', 'text', 'placeholder="contoh: GBK"')}</div></div>
      <div class="field"><span class="lbl">Pilih ${need} hari lari lainnya</span>${chips('schedule.runDays', DAYS, true, [Number(s.longDay)])}<div class="hint">Usahakan ada jeda sehari di antara hari lari. Sesi kualitas otomatis ditaruh di hari yang paling jauh dari long run.</div></div>
      <div class="row2"><div class="field"><label>Jam lari biasa</label>${inp('schedule.runTime', 'time')}</div><div class="field"><label>Tempat lari biasa (opsional)</label>${inp('schedule.runPlace', 'text', 'placeholder="contoh: sekitar rumah"')}</div></div>`;
    }
    if (wzStep === 3) {
      const st = wz.strength || {}, sp = wz.sport || {};
      return `
      <div class="card"><label class="toggle"><span>Latihan kekuatan (calisthenics)</span><input type="checkbox" data-f="strength.on" ${st.on ? 'checked' : ''}></label>
      ${st.on ? `<div class="field"><span class="lbl">Hari latihan kekuatan</span>${chips('strength.days', DAYS, true)}<div class="hint">2× seminggu ideal. Boleh di hari lari (dikerjakan setelah lari).</div></div>
      <div class="field"><label>Jam</label>${inp('strength.time', 'time')}</div>` : '<p class="small muted">Disarankan menyala: otot kuat = lebih tahan cedera.</p>'}</div>
      <div class="card"><label class="toggle"><span>Olahraga lain rutin</span><input type="checkbox" data-f="sport.on" ${sp.on ? 'checked' : ''}></label>
      ${sp.on ? `<div class="field"><label>Olahraga apa?</label>${inp('sport.name', 'text', 'placeholder="contoh: Badminton, futsal, gym"')}</div>
      <div class="field"><span class="lbl">Hari</span>${chips('sport.day', DAYS, false)}</div>
      <div class="row2"><div class="field"><label>Jam</label>${inp('sport.time', 'time')}</div><div class="field"><label>Durasi</label>${inp('sport.dur', 'text', 'placeholder="contoh: 2 jam"')}</div></div>` : '<p class="small muted">Misalnya badminton atau futsal mingguan, supaya jadwal lari menyesuaikan.</p>'}</div>`;
    }
    // langkah 4: libur + ringkasan
    const P = Plan.generate(wz);
    const ph = {}; P.weeks.forEach(w => { ph[w.phase] = (ph[w.phase] || 0) + 1; });
    const w0 = P.weeks[0];
    const brks = wz.breaks || [];
    return `
      <div class="card"><span class="lbl">Libur / perjalanan (opsional)</span>
      <p class="small muted" style="margin:0">Tanggal liburan, dinas, atau mudik. Minggu itu otomatis jadi minggu ringan.</p>
      ${brks.map((b, i) => `<div class="brk"><div class="field" style="margin:6px 0"><input type="text" data-f="breaks.${i}.label" value="${esc(b.label || '')}" placeholder="Nama, contoh: Trip Jepang"></div>
        <div class="row2"><div><label>Dari</label><input type="date" data-f="breaks.${i}.from" data-rr="1" value="${esc(b.from || '')}"></div><div><label>Sampai</label><input type="date" data-f="breaks.${i}.to" data-rr="1" value="${esc(b.to || '')}"></div></div>
        <div class="del"><button type="button" class="btn sm ghost" data-act="delbrk" data-i="${i}">Hapus</button></div></div>`).join('')}
      <button type="button" class="btn sm ghost" data-act="addbrk" style="margin-top:10px">+ Tambah libur</button></div>
      <h2>Ringkasan jadwalmu</h2>
      ${P.warnings.map(w => `<div class="banner">${esc(w)}</div>`).join('')}
      <div class="sum">
        <div><b>${P.N}</b><span>minggu program</span></div>
        <div><b>${nf(P.peakLR)} km</b><span>long run terjauh</span></div>
        <div><b>${nf(w0.target)} km</b><span>minggu pertama</span></div>
        <div><b>${nf(Math.max(...P.weeks.map(w => w.target)))} km</b><span>minggu terberat</span></div>
      </div>
      <p class="small muted">Fase: ${Object.entries(ph).map(([k, v]) => `${esc(k)} ${v} mg`).join(' · ')}. ${P.paces.predict ? `Perkiraan finis ${esc(P.goal.label)} dari 5K-mu: <b>${hms(P.paces.predict)}</b>.` : ''}</p>`;
  }
  function validateStep() {
    const g = wz.goal, s = wz.schedule;
    if (wzStep === 0) {
      if (g.type === 'race') { if (!g.raceDate) return 'Isi tanggal lomba.'; if (pd(g.raceDate) <= TODAY) return 'Tanggal lomba harus setelah hari ini.'; }
      if (g.target && !parseTime(g.target)) return 'Format target waktu: jj:mm:dd, contoh 2:55:00.';
    }
    if (wzStep === 1) {
      if (!wz.start) return 'Isi tanggal mulai.';
      if (g.type === 'race' && pd(wz.start) >= pd(g.raceDate)) return 'Tanggal mulai harus sebelum tanggal lomba.';
      if (wz.level.fiveK && !parseTime(wz.level.fiveK)) return 'Format waktu 5K: mm:dd, contoh 38:32.';
    }
    if (wzStep === 2) {
      const need = Number(s.runs) - 1; const days = (s.runDays || []).filter(d => d !== Number(s.longDay));
      if (days.length !== need) return `Pilih tepat ${need} hari lari selain hari long run (sekarang ${days.length}).`;
    }
    if (wzStep === 3) {
      if (wz.sport.on && !String(wz.sport.name || '').trim()) return 'Isi nama olahraga lainnya, atau matikan pilihannya.';
    }
    if (wzStep === 4) {
      for (const b of wz.breaks || []) { if (!b.from || !b.to) return 'Lengkapi tanggal libur, atau hapus barisnya.'; if (pd(b.to) < pd(b.from)) return 'Tanggal akhir libur sebelum tanggal mulai.'; }
    }
    return '';
  }
  function renderWizard() {
    $('#wizard').innerHTML = `<div class="wrap" style="padding-bottom:calc(env(safe-area-inset-bottom) + 24px)">
      <div class="top" style="align-items:center"><div class="logo" style="color:var(--red)"><i style="background:var(--red);color:#fff">F</i>${esc(APP)}</div>
      ${!wzNew ? '<button type="button" class="btn sm ghost" data-act="wzclose">Batal</button>' : ''}</div>
      <div class="steps">${STEPS.map((s, i) => `<i class="${i <= wzStep ? 'on' : ''}"></i>`).join('')}</div>
      <p class="small muted" style="margin:6px 0 0">Langkah ${wzStep + 1} dari ${STEPS.length}</p>
      <h1>${esc(STEPS[wzStep])}</h1>
      <form id="wzf" novalidate>${wizardStepHTML()}
      ${wzErr ? `<div class="err" role="alert">${esc(wzErr)}</div>` : ''}
      <div class="navbtns">${wzStep > 0 ? '<button type="button" class="btn ghost" data-act="wzback">Kembali</button>' : ''}
      <button type="submit" class="btn red">${wzStep < STEPS.length - 1 ? 'Lanjut' : wzNew ? 'Buat jadwalku' : 'Simpan perubahan'}</button></div></form></div>`;
  }
  function wizardInput(e) {
    const el = e.target; const f = el.dataset && el.dataset.f; if (!f) return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.num && v !== '') v = Number(v);
    if (f.startsWith('breaks.')) { const [, i, k] = f.split('.'); wz.breaks[Number(i)][k] = v; }
    else setP(wz, f, v);
    if (el.type === 'checkbox' || (e.type === 'change' && el.dataset.rr)) renderWizard();
  }
  document.addEventListener('input', e => { if (wizardOpen && e.target.closest('#wizard')) wizardInput(e); });
  document.addEventListener('change', e => { if (wizardOpen && e.target.closest('#wizard') && (e.target.type === 'checkbox' || e.target.tagName === 'SELECT' || e.target.dataset.rr)) wizardInput(e); });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'wzf') return; e.preventDefault();
    wzErr = validateStep(); if (wzErr) { renderWizard(); return; }
    if (wzStep < STEPS.length - 1) { wzStep++; renderWizard(); window.scrollTo(0, 0); return; }
    const p = JSON.parse(JSON.stringify(wz));
    p.schedule.runDays = (p.schedule.runDays || []).filter(d => d !== Number(p.schedule.longDay));
    Store.save(d => { d.v = 1; d.profile = p; if (!d.createdAt) d.createdAt = Date.now(); });
    wizardOpen = false; location.hash = '#hari-ini'; route(); window.scrollTo(0, 0);
  });

  /* ---------- aplikasi ---------- */
  const tagN = { run: 'Lari', q: 'Kualitas', long: 'Long run', calis: 'Kekuatan', test: 'Tes', race: 'Lomba', sport: 'Olahraga' };
  const ck = id => `<button class="chk${doneMap()[id] ? ' on' : ''}" data-done="${esc(id)}" aria-label="Tandai selesai"><i><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></i></button>`;
  const itemH = (it, d) => {
    const km = it.km ? ` · ${nf(it.km)} km` : '';
    const meta = [it.time, it.place].filter(Boolean).map(esc).join(' · ');
    return `<div class="it"><div><div class="t">${it.k !== 'rest' && it.k !== 'sport' ? `<span class="tag ${it.k}">${tagN[it.k] || ''}</span>` : ''}${esc(it.t)}${km}</div><div class="s">${meta}${meta && it.desc ? '<br>' : ''}${esc(it.desc || '')}</div></div>${it.k !== 'rest' ? ck(it.id) : '<span></span>'}</div>`;
  };
  const dayH = x => `<div class="day${diffD(x.d, TODAY) === 0 ? ' today' : ''}"><div class="dt"><span>${HARI3[wdi(x.d)]}</span><b>${x.d.getDate()}</b><span>${BLN[x.d.getMonth()]}</span></div><div>${x.items.map(it => itemH(it, x.d)).join('')}</div></div>`;

  function renderHeader() {
    const P = getPlan(), p = prof();
    const raceName = P.isRace ? (p.goal.raceName || `Lomba ${P.goal.label}`) : `Program ${P.goal.label}`;
    $('#appTitle').textContent = raceName;
    const wi = curWeekIdx(), wk = P.weeks[wi];
    const before = TODAY < P.start;
    $('#sub').textContent = before ? `Mulai ${fmt(P.start)} · ${P.N} minggu` : `Minggu ${wi + 1} dari ${P.N} · ${wk.phase}`;
    const dl = diffD(P.end, TODAY);
    $('#days').textContent = dl > 0 ? dl : dl === 0 ? 'H' : '✓';
    $('#daysLbl').textContent = dl > 0 ? (P.isRace ? 'hari lagi' : 'hari tersisa') : dl === 0 ? (P.isRace ? 'hari lomba!' : 'hari tes') : 'selesai';
    const av = $('#avatar'); const u = Store.user;
    const photo = u && /^https:\/\//.test(u.photo || '') ? u.photo : '';
    av.style.backgroundImage = photo ? `url("${photo.replace(/"/g, '%22')}")` : '';
    av.textContent = photo ? '' : ((p.name || (u && u.name) || 'F').trim()[0] || 'F').toUpperCase();
    const b = [];
    if (Store.error) b.push(`<div class="banner err"><span>${esc(Store.error)}</span><button class="btn sm ghost" data-act="dismiss">Tutup</button></div>`);
    if (Store.notice) b.push(`<div class="banner"><span>${esc(Store.notice)}</span><button class="btn sm ghost" data-act="dismiss">Tutup</button></div>`);
    if (Store.mode === 'guest' && Store.loginAvailable()) b.push(`<div class="banner"><span>Mode tanpa akun: data hanya di perangkat ini.</span><button class="btn sm red" data-act="login">Masuk dengan Google</button></div>`);
    $('#banners').innerHTML = b.join('');
  }

  function upcoming(n) {
    const P = getPlan(), out = [];
    for (const wk of P.weeks) for (const x of wk.days) { if (diffD(x.d, TODAY) <= 0) continue; for (const it of x.items) if (it.k !== 'rest' && out.length < n) out.push({ d: x.d, it }); }
    return out;
  }
  function testDist(it) { const m = /Tes (\d+)K/.exec(it.t); if (m) return Number(m[1]); if (/Half/.test(it.t)) return 21.0975; if (it.k === 'test' || it.k === 'race') { const g = getPlan().goal; if (it.k === 'race' || it.t.includes(g.label)) return g.km; } return null; }

  function renderToday() {
    const P = getPlan(), wi = curWeekIdx(), wk = P.weeks[wi];
    const before = TODAY < P.start, after = diffD(TODAY, P.end) > 0;
    const td = wk.days.find(x => diffD(x.d, TODAY) === 0);
    const main = td && !before && !after ? td.items.find(i => i.k !== 'rest') : null;
    const lbl = `Hari ini · ${HARI[wdi(TODAY)]} ${fmt(TODAY)}`;
    let bib;
    if (after) bib = `<p class="lbl">${esc(lbl)}</p><div class="big">✓</div><div class="ttl">Program selesai!</div><p class="desc">Kamu sudah sampai garis finis program ini. Mau target baru? Buka Profil → Ubah rencana.</p>`;
    else if (main) {
      const big = main.km ? nf(main.km) + '<span style="font-size:.4em"> km</span>' : esc(main.time || '—');
      const dn = doneMap()[main.id];
      const lg = logMap()[key(TODAY)] || {};
      const tdst = testDist(main);
      bib = `<p class="lbl">${esc(lbl)}</p><div class="big">${big}</div><div class="ttl">${esc(main.t)}</div><div class="meta">${[main.km ? main.time : '', main.place].filter(Boolean).map(esc).join(' · ')}</div><p class="desc">${esc(main.desc)}</p>
      <div class="row2b"><button class="btn red" data-done="${esc(main.id)}">${dn ? 'Selesai ✓ (batalkan)' : 'Tandai selesai'}</button>${main.k === 'calis' ? '<a class="btn ghost" href="#latihan">Buka panduan</a>' : ''}</div>
      ${isRunK(main.k) ? `<form class="logbox" data-log="${key(TODAY)}" data-tdist="${tdst || ''}"><div><label>Jarak (km)</label><input type="number" step="0.01" min="0" inputmode="decimal" name="km" value="${esc(lg.km ?? main.km ?? '')}"></div><div><label>${tdst ? 'Waktu tes/lomba' : 'Durasi'} (mm:dd)</label><input type="text" name="time" inputmode="numeric" placeholder="${tdst ? '25:30' : '35:00'}" value="${esc(lg.sec ? hms(lg.sec) : '')}"></div><button class="btn sm" type="submit">Simpan</button></form>` : ''}`;
    } else {
      const nx = upcoming(1)[0];
      bib = `<p class="lbl">${esc(lbl)}</p><div class="big">${before ? 'SOON' : 'REST'}</div><div class="ttl">${before ? 'Program belum mulai' : 'Istirahat'}</div><p class="desc">${before ? `Program mulai Senin ${esc(fmt(P.start))}. Pemanasan dulu: baca tab Panduan.` : esc((td && td.items[0] && td.items[0].desc) || 'Istirahat juga bagian dari latihan.')}${nx ? `<br><br><b>Berikutnya:</b> ${esc(HARI[wdi(nx.d)])} ${esc(fmt(nx.d))}, ${esc(nx.it.t)}${nx.it.km ? ' ' + nf(nx.it.km) + ' km' : ''}${nx.it.time ? ', ' + esc(nx.it.time) : ''}.` : ''}</p>`;
    }
    const dk = weekDone(wk), tgt = wk.km || wk.target;
    const nexts = upcoming(4);
    $('#v-hari-ini').innerHTML = `
      ${P.warnings.map(w => `<div class="banner">${esc(w)}</div>`).join('')}
      <div class="track"><div class="bib" id="bib">${bib}</div></div>
      <h2>Minggu ini</h2>
      <div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>Minggu ${wi + 1} · ${esc(fmt(wk.start))}–${esc(fmt(wk.end))}</b><span class="cd" style="font-size:20px;font-weight:700;white-space:nowrap">${nf(dk)} / ${nf(tgt)} km</span></div>
      <div class="prog"><i style="width:${tgt ? Math.min(100, dk / tgt * 100) : 0}%"></i></div>
      ${wk.note ? `<p class="small muted" style="margin:0 0 6px">${esc(wk.note)}</p>` : ''}${wk.ramadan ? '<p class="small muted" style="margin:0 0 6px">Perkiraan Ramadan: kalau puasa, lari setelah berbuka ringan; long run boleh dipindah ke malam & dikurangi ±20%.</p>' : ''}
      ${wk.days.map(dayH).join('')}</div>
      <h2>Berikutnya</h2>
      <div class="card">${nexts.length ? nexts.map(n => `<div class="day"><div class="dt"><span>${HARI3[wdi(n.d)]}</span><b>${n.d.getDate()}</b><span>${BLN[n.d.getMonth()]}</span></div><div>${itemH(n.it, n.d)}</div></div>`).join('') : '<p class="muted">Tidak ada sesi lagi.</p>'}</div>`;
  }

  function renderWeeks() {
    const P = getPlan(), wi = curWeekIdx();
    $('#v-jadwal').innerHTML = `<div class="card small" style="margin-bottom:12px"><b>${esc(P.isRace ? (prof().goal.raceName || 'Lomba ' + P.goal.label) : 'Program ' + P.goal.label)}</b> · ${P.N} minggu, ${esc(fmt(P.start))} – ${esc(fmt(P.end))} ${P.end.getFullYear()}. Lari ${P.days.R}× seminggu, long run tiap ${esc(HARI[P.days.longDay])}. Ubah kapan saja di Profil.</div>
    ${P.warnings.map(w => `<div class="banner">${esc(w)}</div>`).join('')}
    ${P.weeks.map((wk, i) => `<details class="wk${i === wi ? ' cur' : ''}" id="wk${i + 1}"${i === wi ? ' open' : ''}><summary><span class="wn">Minggu ${wk.w}<span class="ph">${esc(wk.phase)}${wk.deload ? ' · ringan' : ''}${wk.brk ? ' · ' + esc(wk.brk) : ''}</span></span><span class="wkm">${nf(weekDone(wk))} / ${nf(wk.km)} km</span><span class="wsub">${esc(fmt(wk.start))} – ${esc(fmt(wk.end))}${i === wi ? ' · minggu ini' : ''}${wk.longKm ? ` · long ${nf(wk.longKm)} km` : ''}</span></summary>
    <div class="wbody">${wk.note ? `<div class="note">${esc(wk.note)}</div>` : ''}${wk.ramadan ? '<div class="note">Perkiraan Ramadan. Kalau puasa: lari setelah berbuka ringan, long run pindah ke malam & dikurangi ±20%.</div>' : ''}${wk.days.map(dayH).join('')}</div></details>`).join('')}`;
  }

  /* ---------- latihan kekuatan ---------- */
  let ses = null;
  function renderLatihan() {
    const P = getPlan(), wi = curWeekIdx(), wk = P.weeks[wi];
    const lv = PHASE_LV[wk.phase] ?? 0;
    const lite = wk.deload || wk.phase === 'Taper' || wk.phase === 'Lomba' || !!wk.brk;
    if (!ses) { const td = wk.days.find(x => diffD(x.d, TODAY) === 0); const c = td && td.items.find(i => i.k === 'calis'); ses = c ? c.ses : 'A'; }
    const st = prof().strength || {};
    const dk = key(TODAY);
    $('#v-latihan').innerHTML = `
      ${!st.on ? '<div class="banner">Latihan kekuatan sedang dimatikan di rencanamu. Panduan ini tetap bisa dipakai kapan saja. Nyalakan lewat Profil → Ubah rencana.</div>' : ''}
      <div class="card"><div class="seg" id="sesi"><button data-s="A" class="${ses === 'A' ? 'on' : ''}">Sesi A · Kaki & core</button><button data-s="B" class="${ses === 'B' ? 'on' : ''}">Sesi B · Atas & keseimbangan</button></div>
      <p class="small" style="margin:10px 0 0"><b>${esc(LV_NAMES[lv])}</b>. Kamu di minggu ${wi + 1} (${esc(wk.phase)}). ${lite ? 'Minggu ringan: kurangi 1 set dari angka di bawah.' : 'Set × repetisi sudah disesuaikan.'} Level naik otomatis mengikuti fase lari.</p></div>
      <h2>Pemanasan · 5 menit</h2>
      <div class="card"><ol class="list"><li>Jalan di tempat atau jumping jack ringan, 1 menit</li><li>Ayun kaki depan–belakang, 10× per kaki (pegang dinding)</li><li>Ayun kaki ke samping, 10× per kaki</li><li>Putar pinggul & lengan, 10× tiap arah</li><li>8 squat pelan, turun 3 detik</li></ol></div>
      <h2>Latihan inti · Sesi ${ses}</h2>
      <div class="card">${EX[ses].map((e, i) => { const id = `ex:${dk}:${ses}${i}`, a = e.a[lv]; return `<details class="ex"><summary><span class="num">${i + 1}</span><span><span class="exn">${esc(e.n[lv])}</span><br><span class="exd">${esc(e.d[lv])}</span><span class="play">▶ lihat gerakan</span></span>${ck(id)}</summary>
        <div class="exb"><div class="anim" data-anim="${a}"><canvas width="720" height="528"${G3.ready ? '' : ' hidden'}></canvas>${G3.ready ? '' : animSVG(a, ANIM[a].f[0])}</div><p class="animcap">${esc(ANIM[a].t)}</p>
        <ol>${e.s.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="lv"><b>Versi sekarang:</b> ${esc(e.l[lv])}</p><p><b>Fokus:</b> ${esc(e.c)}</p><p><b>Hindari:</b> ${esc(e.x)}</p><p><b>Kenapa penting untuk lari:</b> ${esc(e.y)}</p>
        <p class="muted small">Progresi: ${e.n.map((x, j) => j === lv ? `<b>${esc(x)}</b>` : esc(x)).join(' → ')}</p></div></details>`; }).join('')}</div>
      <h2>Pendinginan · 5 menit</h2>
      <div class="card"><ol class="list"><li>Peregangan betis di dinding, 30 dtk per kaki</li><li>Hip flexor: kuda-kuda berlutut, 30 dtk per sisi</li><li>Hamstring: duduk, raih ujung kaki, 30 dtk</li><li>Paha depan: berdiri, tarik tumit ke bokong, 30 dtk per kaki</li><li>Bokong (angka 4), 30 dtk per sisi</li></ol></div>
      <p class="small muted">Format sirkuit: gerakan 1–6 berurutan = 1 putaran, istirahat 60 detik, ulangi sesuai jumlah set. Timer ada di pojok kanan bawah. Nyeri tajam (bukan pegal) = berhenti.</p>`;
  }

  /* ---------- progres ---------- */
  const observers = new Map();
  function chart(id, fn) { const el = document.getElementById(id); if (!el) return; if (observers.has(id)) observers.get(id).disconnect(); const ro = new ResizeObserver(() => { const W = el.clientWidth, H = el.clientHeight; if (W) el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${fn(W, H)}</svg>`; }); ro.observe(el); observers.set(id, ro); }
  function renderProgress() {
    const P = getPlan(), wi = curWeekIdx();
    let total = 0, doneN = 0, kmDone = 0, bestLong = 0;
    const planned = {}; // tanggal → nama sesi lari di program
    for (const wk of P.weeks) for (const x of wk.days) for (const it of x.items) {
      if (it.k === 'rest') continue;
      if (isRunK(it.k)) planned[key(x.d)] = it.t;
      if (diffD(x.d, TODAY) <= 0) total++;
      if (doneMap()[it.id]) { doneN++; if (isRunK(it.k)) { const km = itemKm(it, x.d); kmDone += km; if (it.k === 'long' || it.k === 'test' || it.k === 'race') bestLong = Math.max(bestLong, km); } }
    }
    // semua catatan lari, termasuk sebelum program & di luar jadwal
    const L = logMap(), pStart = key(P.start);
    const rows = Object.keys(L).filter(k => L[k] && Number(L[k].km) > 0).sort().map(k => ({ k, d: pd(k), km: Number(L[k].km), sec: L[k].sec, n: L[k].n || 1, t: planned[k] || (k < pStart ? 'Sebelum program' : 'Lari tambahan'), src: L[k].src }));
    for (const r of rows) if (r.k >= pStart && !planned[r.k]) kmDone += r.km; // lari tambahan di program
    const histKm = rows.reduce((s, r) => s + r.km, 0), histN = rows.reduce((s, r) => s + r.n, 0);
    const farthest = rows.reduce((m, r) => r.km > m.km ? r : m, { km: 0 });
    const months = {}; for (const r of rows) { const m = r.k.slice(0, 7); months[m] = (months[m] || 0) + r.km; }
    const mKeys = (() => { if (!rows.length) return []; const out = []; let [y, m] = rows[0].k.split('-').map(Number); const [y2, m2] = [TODAY.getFullYear(), TODAY.getMonth() + 1]; while (y < y2 || (y === y2 && m <= m2)) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m > 12) { m = 1; y++; } } return out.slice(-18); })();
    const pct = total ? Math.round(doneN / total * 100) : 0;
    const wkDone = P.weeks.map((wk, i) => i <= wi ? weekDone(wk) : null);
    const pc = P.paces;
    $('#v-progres').innerHTML = `
      <div class="tiles">
        <div class="tile"><span>Sesi selesai</span><b>${pct}<small>%</small></b><span>${doneN} dari ${total} sampai hari ini</span></div>
        <div class="tile"><span>Km di program</span><b>${nf(Math.round(kmDone * 10) / 10)}<small> km</small></b><span>${histKm ? 'total riwayat ' + nf(Math.round(histKm * 10) / 10) + ' km' : ''}</span></div>
        <div class="tile"><span>Lari terjauh</span><b>${nf(Math.round((Math.max(bestLong, farthest.km) || Number(prof().level.longest) || 0) * 10) / 10)}<small> km</small></b><span>${farthest.km > bestLong ? esc(fmt(farthest.d)) + ' ' + farthest.d.getFullYear() : bestLong ? 'di program ini' : 'sebelum program'}</span></div>
        <div class="tile"><span>Perkiraan finis</span><b>${pc.predict ? esc(hms(pc.predict)) : '—'}</b><span>${pc.predict ? 'dari waktu 5K' : 'isi waktu 5K di Profil'}</span></div>
      </div>
      <h2>Target vs selesai per minggu</h2>
      <div class="card"><div class="leg"><span><i style="background:var(--line)"></i>Target</span><span><i style="background:var(--red)"></i>Selesai</span></div><div class="fig" id="f-week"></div><p class="readout" id="r-week">Ketuk batang untuk lihat angkanya.</p></div>
      <h2>Perjalanan long run</h2>
      <div class="card"><div class="leg"><span><i style="background:var(--red2);height:3px"></i>Rencana</span><span><i style="background:var(--red)"></i>Selesai</span></div><div class="fig" id="f-long"></div><p class="readout" id="r-long">Garis putus-putus: jarak target ${esc(P.goal.label)}.</p></div>
      ${mKeys.length > 1 ? `<h2>Km per bulan</h2>
      <div class="card"><div class="fig" id="f-month" style="height:180px"></div><p class="readout" id="r-month">Ketuk batang untuk lihat angkanya.</p></div>` : ''}
      <h2>Catatan lari</h2>
      <div class="card">${rows.length ? `<p class="small muted" style="margin:0 0 8px">${histN} lari · ${nf(Math.round(histKm * 10) / 10)} km sejak ${esc(fmt(rows[0].d))} ${rows[0].d.getFullYear()}</p><div class="scroll logs"><table><thead><tr><th>Tanggal</th><th>Sesi</th><th class="n">Km</th><th class="n">Waktu</th><th class="n">Pace</th></tr></thead><tbody>${rows.slice().reverse().map(r => `<tr><td>${esc(fmt(r.d))}${r.d.getFullYear() !== TODAY.getFullYear() ? ' ' + String(r.d.getFullYear()).slice(2) : ''}</td><td>${esc(r.t)}${r.n > 1 ? ` <span class="muted">(${r.n}×)</span>` : ''}</td><td class="n">${nf(Math.round(r.km * 100) / 100)}</td><td class="n">${r.sec ? esc(hms(r.sec)) : '–'}</td><td class="n">${r.sec && r.km ? esc(mmss(r.sec / r.km)) : '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="margin:0">Belum ada catatan lari. Tandai sesi di Hari ini dan isi jarak & waktunya, atau impor riwayat dari Strava.</p>'}
      <button class="btn sm ghost" data-act="goimport" style="margin-top:10px">Impor riwayat dari Strava</button></div>`;
    if (mKeys.length > 1) chart('f-month', (Wd, H) => {
      const ml = 28, mb = 20, mt = 6, n = mKeys.length, bw = (Wd - ml - 4) / n;
      const max = Math.max(10, ...mKeys.map(k => months[k] || 0)) * 1.12;
      const y = v => H - mb - (v / max) * (H - mb - mt); let s = '';
      const step = max > 120 ? 40 : max > 60 ? 20 : max > 30 ? 10 : 5;
      for (let t = 0; t <= max; t += step) s += `<line x1="${ml}" x2="${Wd}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${ml - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
      const every = Math.max(1, Math.ceil(n / (Wd < 480 ? 6 : 12)));
      mKeys.forEach((k, i) => {
        const X = ml + i * bw, v = months[k] || 0;
        if (v) s += `<rect x="${X + bw * .18}" width="${bw * .64}" y="${y(v)}" height="${y(0) - y(v)}" rx="2" fill="${k >= pStart.slice(0, 7) ? 'var(--red)' : 'var(--red2)'}"/>`;
        if (i % every === 0 || i === n - 1) s += `<text x="${X + bw / 2}" y="${H - 5}" text-anchor="middle">${BLN[Number(k.slice(5)) - 1].slice(0, 3)}</text>`;
        s += `<rect data-m="${k}" data-v="${Math.round(v * 10) / 10}" x="${X}" width="${bw}" y="0" height="${H - mb}" fill="transparent" style="cursor:pointer"/>`;
      });
      return s;
    });
    chart('f-week', (Wd, H) => {
      const ml = 28, mb = 20, mt = 6, n = P.weeks.length, bw = (Wd - ml - 4) / n;
      const max = Math.max(10, ...P.weeks.map(w => w.km), ...wkDone.filter(x => x != null)) * 1.1;
      const y = v => H - mb - (v / max) * (H - mb - mt); let s = '';
      const step = max > 60 ? 20 : max > 30 ? 10 : 5;
      for (let t = 0; t <= max; t += step) s += `<line x1="${ml}" x2="${Wd}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${ml - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
      P.weeks.forEach((w, i) => {
        const X = ml + i * bw;
        s += `<rect x="${X + bw * .12}" width="${bw * .76}" y="${y(w.km)}" height="${y(0) - y(w.km)}" rx="2" fill="var(--line)"/>`;
        const a = wkDone[i]; if (a) s += `<rect x="${X + bw * .28}" width="${bw * .44}" y="${y(a)}" height="${y(0) - y(a)}" rx="2" fill="var(--red)"/>`;
        if (i === wi) s += `<line x1="${X + bw / 2}" x2="${X + bw / 2}" y1="${mt}" y2="${H - mb}" stroke="var(--ink)" stroke-dasharray="3 3" opacity=".5"/>`;
        const every = Math.max(1, Math.ceil(n / (Wd < 480 ? 6 : 12)));
        if (i % every === 0) s += `<text x="${X + bw / 2}" y="${H - 5}" text-anchor="middle">${i + 1}</text>`;
        s += `<rect data-w="${i}" x="${X}" width="${bw}" y="0" height="${H - mb}" fill="transparent" style="cursor:pointer"/>`;
      });
      return s;
    });
    chart('f-long', (Wd, H) => {
      const ml = 28, mr = 30, mb = 20, mt = 8, n = P.weeks.length;
      const lr = P.weeks.map(w => w.longKm || 0);
      const max = Math.max(P.goal.km, ...lr) * 1.08;
      const x = i => ml + (n > 1 ? i / (n - 1) : .5) * (Wd - ml - mr), y = v => H - mb - (v / max) * (H - mb - mt);
      let s = ''; const step = max > 30 ? 10 : 5;
      for (let t = 0; t <= max; t += step) s += `<line x1="${ml}" x2="${Wd - mr}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)"/><text x="${ml - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
      s += `<line x1="${ml}" x2="${Wd - mr}" y1="${y(P.goal.km)}" y2="${y(P.goal.km)}" stroke="var(--ink)" stroke-dasharray="4 4" opacity=".5"/><text x="${Wd - mr + 3}" y="${y(P.goal.km) + 4}">${esc(P.goal.label.split(' ')[0])}</text>`;
      s += `<polyline fill="none" stroke="var(--red2)" stroke-width="2" stroke-dasharray="5 4" points="${lr.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/>`;
      P.weeks.forEach((wk, i) => {
        if (i > wi) return; let best = 0;
        for (const dd of wk.days) for (const it of dd.items) if ((it.k === 'long' || it.k === 'test' || it.k === 'race') && doneMap()[it.id]) best = Math.max(best, itemKm(it, dd.d));
        if (best) s += `<circle cx="${x(i)}" cy="${y(best)}" r="5.5" fill="var(--red)" stroke="var(--card)"/>`;
      });
      const every = Math.max(1, Math.ceil(n / (Wd < 480 ? 6 : 12)));
      for (let i = 0; i < n; i += every) s += `<text x="${x(i)}" y="${H - 5}" text-anchor="middle">${i + 1}</text>`;
      return s;
    });
  }

  /* ---------- panduan ---------- */
  function renderGuide() {
    const P = getPlan(), zn = P.zones, pc = P.paces, g = P.goal;
    const pz = (a, b) => a ? `${mmss(a)}${b ? '–' + mmss(b) : ''}/km` : '—';
    const raceP = pc.race;
    const jakim = /jakim|jakarta international/i.test(prof().goal.raceName || '') && prof().goal.dist === '21k';
    let strat = '';
    if (jakim && raceP) {
      const f = raceP / 500;
      const seg = [['1–3', 'Monas, padat. Anggap pemanasan', 520, 3], ['4–5', 'BI – Bonsir, datar. Tahan diri', 495, 2], ['6–7', 'Benhil, tanjakan. Langkah pendek', 515, 2], ['8–15', 'CFD, datar. Gel km 7 & 14', 480, 8], ['16–19', 'Tanjakan. Jalan cepat kalau HR melonjak', 540, 4], ['20–21,1', 'Last push ke GBK', 460, 1.0975]];
      let cum = 0;
      strat = `<p class="small muted">Rute JAKIM HM (Monas → GBK), pace disesuaikan dengan targetmu (${esc(mmss(raceP))}/km rata-rata).</p><table><thead><tr><th>Km</th><th>Segmen</th><th class="n">Pace</th><th class="n">Kumulatif</th></tr></thead><tbody>${seg.map(([k, t, p, d]) => { const pp = p * f; cum += pp * d; return `<tr><td>${k}</td><td>${t}</td><td class="n">${mmss(pp)}</td><td class="n">${hms(cum)}</td></tr>`; }).join('')}</tbody></table>`;
    } else if (raceP) {
      const d = g.km, a = Math.min(3, d * .15);
      strat = `<table><thead><tr><th>Bagian</th><th class="n">Pace</th><th>Cara</th></tr></thead><tbody>
      <tr><td>Km 1–${nf(Math.round(a))}</td><td class="n">${mmss(raceP + 12)}</td><td>Anggap pemanasan, jangan zig-zag menyalip.</td></tr>
      <tr><td>Tengah</td><td class="n">${mmss(raceP)}</td><td>Pace utama, rata. Minum di setiap water station.${d > 15 ? ' Gel/kurma tiap 40–45 menit.' : ''}</td></tr>
      <tr><td>${d > 15 ? '5 km terakhir' : '20% terakhir'}</td><td class="n">${mmss(raceP - 8)}</td><td>Habiskan sisa tenaga, finis kuat.</td></tr></tbody></table>
      <p class="small muted">Target total ${esc(hms(raceP * d))}${pc.target ? '' : ' (perkiraan dari waktu 5K-mu)'}.</p>`;
    } else strat = '<p class="small muted" style="margin:0">Isi target waktu atau waktu 5K di Profil supaya strategi pace-nya dihitung. Prinsipnya: 2–3 km pertama lebih pelan, tengah rata, sisa tenaga di bagian akhir.</p>';
    $('#v-panduan').innerHTML = `
      <h2 style="margin-top:4px">Intensitas latihan</h2>
      <div class="card"><table class="stack"><thead><tr><th>Latihan</th><th>HR</th><th>Pace</th><th>Rasanya</th></tr></thead><tbody>
        ${[['Easy & long run', zn ? '≤' + zn.z2 : 'Zona 2', pc.easy ? pz(pc.easy[0], pc.easy[1]) : '—', 'Masih bisa ngobrol satu kalimat. Ikuti napas/HR, bukan jam.'],
          ['Pace lomba', zn ? (zn.z2 + 1) + '–' + zn.z3 : 'Zona 3', raceP ? pz(raceP) : '—', 'Terkontrol, masih bisa bicara beberapa kata.'],
          ['Tempo', zn ? (zn.z2 + 1) + '–' + zn.z4 : 'Zona 3–4', pc.tempo ? pz(pc.tempo) : '—', 'Nyaman tapi berat.'],
          ['Interval', zn ? (zn.z3 + 1) + '–' + zn.z4 : 'Zona 4', pc.interval ? pz(pc.interval) : '—', 'Berat, napas cepat.'],
          ['Strides', 'sebentar', 'cepat', '20 detik cepat & rileks, bukan sprint habis-habisan.']].map(r => `<tr><td data-l="Latihan"><b>${r[0]}</b></td><td data-l="HR">${r[1]}</td><td data-l="Pace">${r[2]}</td><td data-l="Rasanya">${r[3]}</td></tr>`).join('')}
      </tbody></table>${!zn || !pc.easy ? '<p class="small muted" style="margin:8px 0 0">Isi usia & waktu 5K di Profil → Ubah rencana supaya angka HR & pace dipersonalisasi.</p>' : ''}${zn ? `<p class="small muted" style="margin:8px 0 0">HR maksimal diperkirakan ${zn.max} (220 − usia). Kalau jam tanganmu punya zona sendiri, pakai itu.</p>` : ''}</div>
      <h2>Lari pagi atau malam</h2>
      <div class="card"><ul class="list">
        <li><b>Pagi:</b> minum 300–500 ml saat bangun. Easy run di bawah 45 menit boleh tanpa makan; sesi berat/long run makan pisang/roti 30–60 menit sebelumnya.</li>
        <li><b>Malam:</b> camilan 1–1,5 jam sebelum lari (pisang, roti, kurma). Selesai sesi berat paling lambat ±20.15 supaya tidur tidak terganggu.</li>
        <li><b>Aman:</b> baju terang/reflektif saat gelap, pilih jalan yang terang, lari melawan arah kendaraan.</li>
        <li><b>Panas & lembap:</b> HR naik lebih cepat. Wajar, pelankan saja dan minum cukup.</li>
        <li><b>Kadens:</b> langkah pendek dan cepat. Target bertahap ±160–170 langkah/menit.</li></ul></div>
      <h2>Makan & minum</h2>
      <div class="card"><ul class="list">
        <li><b>Protein:</b> ±1,4–1,6 g per kg berat badan per hari, dibagi rata (telur, ayam, ikan, tempe, tahu).</li>
        <li><b>Karbo:</b> porsi normal di hari biasa, tambah sehari sebelum & sesudah long run.</li>
        <li><b>Long run >75 menit:</b> bawa air/isotonik, kurma atau gel tiap 40–45 menit. Latihan perut untuk hari lomba.</li>
        <li><b>Minum:</b> urin kuning muda = cukup. Elektrolit setelah sesi panjang atau olahraga berkeringat banyak.</li>
        <li>Hindari makanan bersantan, pedas, atau gorengan sebelum sesi berat.</li></ul><p class="small muted" style="margin:8px 0 0">Panduan umum, bukan dari ahli gizi.</p></div>
      <h2>Libur, Ramadan, & perjalanan</h2>
      <div class="card"><ul class="list">
        <li>Minggu libur/perjalanan yang kamu isi otomatis jadi minggu ringan. Jalan kaki juga dihitung.</li>
        <li>Ramadan: lari setelah berbuka ringan (kurma + air), makan besar setelahnya. Long run boleh pindah ke malam & dikurangi ±20%. Tunda interval kalau lemas.</li>
        <li>Terlewat sesi: lanjutkan jadwal, jangan ditumpuk.</li></ul></div>
      <h2>Strategi hari H</h2>
      <div class="card scroll">${strat}</div>
      <h2>Aturan main</h2>
      <div class="card"><ul class="list"><li>Nyeri tajam atau nyeri yang mengubah cara berlari: berhenti, istirahat, periksakan kalau tidak hilang.</li><li>Sakit (demam, flu berat): istirahat dulu, lanjutkan dari minggu berjalan dengan volume lebih ringan.</li><li>${esc(APP)} menyusun jadwal dengan aturan umum latihan lari, bukan pengganti pelatih atau dokter.</li></ul></div>
      <h2>Pasang di Home Screen</h2>
      <div class="card small"><p style="margin-top:0"><b>iPhone:</b> buka di Safari → tombol Share (kotak panah ke atas) → <b>Add to Home Screen</b> → Add. Setelah itu buka ${esc(APP)} dari ikon di Home Screen dan masuk sekali lagi di sana.</p><p style="margin-bottom:0"><b>Android:</b> buka di Chrome → menu ⋮ → <b>Install app</b> / Tambahkan ke layar utama.</p></div>`;
  }

  /* ---------- impor Strava ---------- */
  let imp = null; // { busy, err, res, done }
  function impHTML() {
    const L = logMap(), last = Object.keys(L).filter(k => L[k] && L[k].src === 'strava').sort().pop();
    let st = '';
    if (imp && imp.busy) st = '<p><b>Membaca file…</b></p>';
    else if (imp && imp.err) st = `<div class="banner err"><span>${esc(imp.err)}</span></div>`;
    else if (imp && imp.res) {
      const r = imp.res;
      st = r.count ? `<div class="imp"><p style="margin:0 0 8px"><b>Ditemukan ${r.count} lari</b> di ${r.days} hari · ${nf(r.totalKm)} km<br>${esc(fmt(pd(r.from)))} ${r.from.slice(0, 4)} – ${esc(fmt(pd(r.to)))} ${r.to.slice(0, 4)}${r.walks ? `<br><span class="muted">${r.walks} aktivitas dilewati karena lebih mirip jalan/hiking (lebih lambat dari 10:00/km dengan banyak berhenti).</span>` : ''}</p><p class="muted" style="margin:0 0 10px">Jarak & waktu di tanggal yang sama akan diganti data Strava. Sesi lari${prof().sport && prof().sport.on ? ' & ' + esc(prof().sport.name) : ''} di jadwal yang sudah dilakukan otomatis dicentang.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm red" data-act="impsave">Simpan ke ${esc(APP)}</button><button class="btn sm ghost" data-act="impcancel">Batal</button></div></div>`
        : '<div class="banner err"><span>Tidak ada aktivitas lari di file ini.</span></div>';
    } else if (imp && imp.done) st = `<div class="banner"><span>${esc(imp.done)}</span></div>`;
    return `<p style="margin-top:0">Masukkan seluruh riwayat larimu dari Strava sekaligus. File diproses di HP-mu saja.</p>
      <ol class="list" style="padding-left:18px"><li>Buka <b>strava.com</b> di browser → <b>Settings</b> → <b>My Account</b> → <b>Download or Delete Your Account</b> → <b>Get Started</b> → <b>Request Your Archive</b>.</li>
      <li>Tunggu email dari Strava (biasanya beberapa menit sampai beberapa jam), lalu unduh file <b>.zip</b>-nya.</li>
      <li>Ketuk tombol di bawah dan pilih file ZIP itu (atau <b>activities.csv</b> di dalamnya).</li></ol>
      ${st}
      <label class="btn ghost" style="margin-top:8px;display:inline-flex;cursor:pointer">Pilih file Strava (.zip / .csv)<input type="file" id="impfile" accept=".zip,.csv,application/zip,text/csv" hidden></label>
      ${last ? `<p class="muted" style="margin:10px 0 0">Data Strava terakhir di ${esc(APP)}: ${esc(fmt(pd(last)))} ${last.slice(0, 4)}. Impor ulang kapan saja; data yang sama tidak akan dobel.</p>` : ''}`;
  }
  function refreshImp() { const h = document.getElementById('impor'); if (h && h.nextElementSibling) h.nextElementSibling.innerHTML = impHTML(); }
  document.addEventListener('change', async e => {
    if (e.target.id !== 'impfile') return; const f = e.target.files && e.target.files[0]; if (!f) return;
    imp = { busy: true }; refreshImp();
    try { imp = { res: await StravaImport.readFile(f) }; } catch (err) { imp = { err: err.message || 'File tidak bisa dibaca.' }; }
    refreshImp();
  });
  function applyImport(r) {
    const P = getPlan(), p = prof(), sp = p.sport && p.sport.on ? String(p.sport.name || '').toLowerCase().trim() : '';
    let ticked = 0;
    Store.save(d => {
      d.logs = d.logs || {}; d.done = d.done || {};
      for (const k in r.logs) d.logs[k] = r.logs[k];
      for (const wk of P.weeks) for (const x of wk.days) { const k = key(x.d); for (const it of x.items) {
        if (d.done[it.id]) continue;
        if (isRunK(it.k) && r.logs[k]) { d.done[it.id] = 1; ticked++; }
        else if (it.k === 'sport' && sp && (r.other[k] || []).some(t => t.includes(sp) || sp.includes(t))) { d.done[it.id] = 1; ticked++; }
      } }
    });
    return ticked;
  }

  /* ---------- profil ---------- */
  let delArm = 0;
  function renderProfile() {
    const p = prof(); if (!p) return; const P = getPlan(); const u = Store.user; const s = p.schedule;
    const who = Store.mode === 'cloud' && u ? `<b>${esc(u.name || p.name || 'Kamu')}</b><br><span class="small muted">${esc(u.email)}</span>` : `<b>${esc(p.name || 'Tamu')}</b><br><span class="small muted">Mode tanpa akun · data di perangkat ini</span>`;
    const days = arr => (arr || []).slice().sort((a, b) => a - b).map(d => HARI3[d]).join(', ');
    $('#v-profil').innerHTML = `
      <div class="card" style="display:flex;gap:12px;align-items:center"><div class="avatar" style="width:52px;height:52px;${u && /^https:\/\/[\w.\/\-?=&%~+:]+$/.test(u.photo || '') ? `background-image:url('${u.photo}')` : ''}">${u && /^https:\/\//.test(u.photo || '') ? '' : esc(((p.name || 'F')[0] || 'F').toUpperCase())}</div><div>${who}</div></div>
      <div class="stack-btn" style="margin-top:12px">
        <button class="btn red" data-act="edit">Ubah rencana</button>
        ${Store.mode === 'guest' && Store.loginAvailable() ? `<button class="btn gbtn" data-act="login">${GSVG}<span>Masuk dengan Google & simpan ke akun</span></button>` : ''}
        ${deferredInstall ? '<button class="btn ghost" data-act="install">Pasang di Home Screen</button>' : ''}
        <button class="btn ghost" data-act="share">Bagikan ${esc(APP)}</button>
        ${Store.mode === 'cloud' ? '<button class="btn ghost" data-act="logout">Keluar</button>' : ''}
      </div>
      <h2>Rencanamu</h2>
      <div class="card"><dl class="kv">
        <dt>Tujuan</dt><dd>${esc(P.isRace ? (p.goal.raceName || 'Lomba ' + P.goal.label) : 'Program ' + P.goal.label)}</dd>
        <dt>Jarak</dt><dd>${esc(P.goal.label)}</dd>
        <dt>${P.isRace ? 'Tanggal lomba' : 'Selesai'}</dt><dd>${esc(fmt(P.end))} ${P.end.getFullYear()}</dd>
        <dt>Mulai</dt><dd>${esc(fmt(P.start))} · ${P.N} minggu</dd>
        ${p.goal.target ? `<dt>Target waktu</dt><dd>${esc(p.goal.target)}</dd>` : ''}
        <dt>Lari</dt><dd>${P.days.R}× · ${esc(days(P.days.days))} ${esc(s.runTime || '')}</dd>
        <dt>Long run</dt><dd>${esc(HARI[P.days.longDay])} ${esc(s.longTime || '')}</dd>
        <dt>Kekuatan</dt><dd>${p.strength && p.strength.on ? esc(days(p.strength.days)) + ' ' + esc(p.strength.time || '') : 'Tidak'}</dd>
        ${p.sport && p.sport.on ? `<dt>${esc(p.sport.name)}</dt><dd>${esc(HARI[p.sport.day])} ${esc(p.sport.time || '')}</dd>` : ''}
        ${(p.breaks || []).map(b => `<dt>${esc(b.label || 'Libur')}</dt><dd>${esc(fmt(pd(b.from)))} – ${esc(fmt(pd(b.to)))}</dd>`).join('')}
      </dl></div>
      <h2 id="impor">Impor dari Strava</h2>
      <div class="card small">${impHTML()}</div>
      <h2>Data</h2>
      <div class="card small"><p style="margin-top:0">${Store.mode === 'cloud' ? 'Jadwal, centang, dan catatan larimu tersimpan di akun Google-mu dan hanya bisa dibaca olehmu.' : 'Data tersimpan di perangkat ini saja. Masuk dengan Google supaya aman dan bisa dibuka di HP lain.'}</p>
      <button class="btn sm ghost" data-act="delete">${delArm && Date.now() - delArm < 5000 ? 'Yakin? Ketuk lagi untuk hapus semua' : 'Hapus semua data saya'}</button></div>
      <p class="small muted" style="text-align:center;margin-top:18px">${esc(APP)} · ${esc(TAG1)}<br>${esc(TAG2)}</p>`;
  }

  /* ---------- render utama & navigasi ---------- */
  const VIEWS = ['hari-ini', 'jadwal', 'latihan', 'progres', 'panduan', 'profil'];
  function renderApp() {
    if (!getPlan()) return;
    const open = [...document.querySelectorAll('#app details[open]')].map(d => d.id || (d.querySelector('.exn') || {}).textContent);
    renderHeader(); renderToday(); renderWeeks(); renderLatihan(); renderProgress(); renderGuide(); renderProfile();
    document.querySelectorAll('#app details').forEach(d => { const k = d.id || (d.querySelector('.exn') || {}).textContent; if (open.includes(k)) d.open = true; });
    show(false);
  }
  let lastView = '';
  function show(scroll = true) {
    const h = location.hash.slice(1), v = VIEWS.includes(h) ? h : 'hari-ini';
    VIEWS.forEach(x => { const el = document.getElementById('v-' + x); if (el) el.classList.toggle('on', x === v); });
    document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    $('#timer').classList.toggle('show', v === 'latihan' && !$('#app').hidden);
    if (v === 'latihan') G3.load();
    if (scroll && v !== lastView) { window.scrollTo(0, 0); if (v === 'jadwal') { const c = document.getElementById('wk' + (curWeekIdx() + 1)); if (c) setTimeout(() => c.scrollIntoView({ block: 'start' }), 30); } }
    lastView = v;
  }
  window.addEventListener('hashchange', () => { if (!$('#app').hidden) show(true); });

  /* ---------- aksi ---------- */
  document.addEventListener('click', async e => {
    const ch = e.target.closest('[data-chip]');
    if (ch && wizardOpen) {
      e.preventDefault(); const f = ch.dataset.chip; const val = JSON.parse(ch.dataset.val);
      if (ch.dataset.multi) { const cur = (getP(wz, f) || []).slice(); const i = cur.indexOf(val); if (i >= 0) cur.splice(i, 1); else cur.push(val); setP(wz, f, cur.sort((a, b) => a - b)); }
      else setP(wz, f, val);
      if (f === 'schedule.longDay') wz.schedule.runDays = (wz.schedule.runDays || []).filter(d => d !== val);
      wzErr = ''; renderWizard(); return;
    }
    const b = e.target.closest('[data-done]');
    if (b) { e.preventDefault(); e.stopPropagation(); const id = b.dataset.done; Store.save(d => { d.done = d.done || {}; if (d.done[id]) delete d.done[id]; else d.done[id] = 1; }); return; }
    const s = e.target.closest('#sesi button'); if (s) { ses = s.dataset.s; renderLatihan(); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'login') { e.preventDefault(); Store.signIn(); }
    else if (act === 'guest') { if (Store.hasGuest()) Store.useGuest(); else { Store.mode = 'guest'; openWizard(true); } }
    else if (act === 'edit') openWizard(false);
    else if (act === 'wzback') { wzStep = Math.max(0, wzStep - 1); wzErr = ''; renderWizard(); window.scrollTo(0, 0); }
    else if (act === 'wzclose') { wizardOpen = false; route(); }
    else if (act === 'addbrk') { wz.breaks = wz.breaks || []; wz.breaks.push({ label: '', from: '', to: '' }); renderWizard(); }
    else if (act === 'delbrk') { wz.breaks.splice(Number(a.dataset.i), 1); renderWizard(); }
    else if (act === 'logout') { await Store.signOut(); location.hash = ''; }
    else if (act === 'goimport') { location.hash = 'profil'; setTimeout(() => { const h = document.getElementById('impor'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); }
    else if (act === 'impcancel') { imp = null; refreshImp(); }
    else if (act === 'impsave' && imp && imp.res) { const r = imp.res; const t = applyImport(r); imp = { done: `${r.count} lari (${nf(r.totalKm)} km) tersimpan${t ? `, ${t} sesi jadwal dicentang` : ''}. Lihat di tab Progres.` }; renderApp(); }
    else if (act === 'dismiss') { Store.error = ''; Store.notice = ''; route(); }
    else if (act === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall = null; route(); }
    else if (act === 'share') {
      const url = cfg.appUrl || new URL('./', location.href).href; const text = `${APP} — ${TAG1} ${TAG2}`;
      try { if (navigator.share) await navigator.share({ title: APP, text, url }); else { await navigator.clipboard.writeText(url); a.textContent = 'Link disalin ✓'; } } catch (err) { }
    }
    else if (act === 'delete') {
      if (delArm && Date.now() - delArm < 5000) { delArm = 0; await Store.deleteAll(); wizardOpen = false; location.hash = ''; route(); }
      else { delArm = Date.now(); renderProfile(); }
    }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('form.logbox'); if (!f) return; e.preventDefault();
    const dk = f.dataset.log, km = f.km.value === '' ? null : Number(f.km.value), sec = parseTime(f.time.value);
    const tdist = Number(f.dataset.tdist) || 0;
    let updated5k = '';
    Store.save(d => {
      d.logs = d.logs || {}; d.logs[dk] = { km, sec: sec || null };
      d.done = d.done || {}; d.done[dk + ':run'] = 1;
      if (tdist && sec && sec > 300) { const t5 = sec * Math.pow(5 / tdist, 1.06); updated5k = mmss(t5); d.profile.level.fiveK = updated5k; }
    });
    if (updated5k) { Store.notice = `Hasil tes dicatat. Waktu 5K setaramu ${updated5k}: pace & perkiraan finis sudah diperbarui.`; route(); }
  });

  /* ---------- timer istirahat ---------- */
  let tm = null, left = 0; const tb = $('#timer');
  tb.addEventListener('click', () => {
    if (tm) { clearInterval(tm); tm = null; tb.textContent = 'Istirahat 60 dtk'; return; }
    left = 60; tb.textContent = 'Istirahat · 60';
    tm = setInterval(() => { left--; if (left <= 0) { clearInterval(tm); tm = null; tb.textContent = 'Lanjut! ▸ 60 dtk'; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (err) { } } else tb.textContent = 'Istirahat · ' + left; }, 1000);
  });

  /* ---------- animasi gerakan ---------- */
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fc = 0;
  function tick(ms) {
    if (!(G3.ready && (fc++ & 1)) && !$('#app').hidden) {
      for (const el of document.querySelectorAll('#v-latihan.on details[open] .anim')) {
        const k = el.dataset.anim; const q = RM ? ANIM[k].f[Math.floor(ms / 1600) % ANIM[k].f.length] : animFrame(k, ms);
        const c = el.querySelector('canvas');
        if (G3.ready && c) { if (c.hidden) { c.hidden = false; const sv = el.querySelector('svg'); if (sv) sv.remove(); } G3.render(k, q, c); }
        else { const g = el.querySelector('.fig-g'); if (g) g.innerHTML = figure(q); }
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------- chart readout ---------- */
  document.addEventListener('click', e => {
    const m = e.target.closest('#f-month rect[data-m]');
    if (m) { const k = m.dataset.m; $('#r-month').textContent = `${BLN[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}: ${nf(Number(m.dataset.v))} km`; return; }
    const r = e.target.closest('#f-week rect[data-w]'); if (!r) return;
    const P = getPlan(), i = Number(r.dataset.w), w = P.weeks[i];
    $('#r-week').textContent = `Minggu ${i + 1} (${w.phase}, ${fmt(w.start)}): target ${nf(w.km)} km, long run ${nf(w.longKm)} km · selesai ${i <= curWeekIdx() ? nf(weekDone(w)) + ' km' : 'belum berjalan'}`;
  });

  /* ---------- mulai ---------- */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && diffD(today(), TODAY) !== 0) { TODAY = today(); route(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => { });
  Store.on(() => { if (!wizardOpen) route(); });
  route();
  Store.init();
})();
