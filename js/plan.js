/* Finisin — generator jadwal latihan dari isian form.
   Semua tanggal pakai waktu lokal. Indeks hari: 0 = Senin ... 6 = Minggu. */
(function (root) {
  'use strict';
  const DAY = 864e5;
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const HARI3 = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  const DIST = {
    '5k': { km: 5, label: '5K', peakLR: 8, peakW: 24, minWeeks: 4, taper: 1, shareA: .38, shareB: .42, easyRace: 3 },
    '10k': { km: 10, label: '10K', peakLR: 14, peakW: 32, minWeeks: 6, taper: 1, shareA: .40, shareB: .45, easyRace: 4 },
    '21k': { km: 21.0975, label: 'Half Marathon', peakLR: 18, peakW: 38, minWeeks: 10, taper: 2, shareA: .40, shareB: .49, easyRace: 5 },
    '42k': { km: 42.195, label: 'Marathon', peakLR: 32, peakW: 58, minWeeks: 16, taper: 3, shareA: .40, shareB: .52, easyRace: 6 }
  };

  // Perkiraan Ramadan (bisa bergeser 1–2 hari).
  const RAMADAN = [['2026-02-18', '2026-03-19'], ['2027-02-08', '2027-03-09'], ['2028-01-28', '2028-02-26']];

  const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const wd = d => (d.getDay() + 6) % 7;
  const monday = d => addD(d, -wd(d));
  const diffD = (a, b) => Math.round((a - b) / DAY);
  const rh = x => Math.max(0, Math.round(x * 2) / 2);
  const nf = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const fmt = d => d.getDate() + ' ' + BLN[d.getMonth()];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mmss = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const parseTime = t => { if (!t) return null; const p = String(t).trim().split(':').map(Number); if (p.some(isNaN)) return null; return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : null; };

  /* Profil bawaan untuk form */
  function defaultProfile(today) {
    const t = today || new Date();
    return {
      name: '',
      goal: { type: 'race', dist: '21k', raceName: '', raceDate: key(addD(t, 26 * 7)), weeks: 12, target: '' },
      start: key(t),
      level: { longest: 5, weekly: 10, fiveK: '', age: '' },
      schedule: { runs: 3, runDays: [1, 3], longDay: 6, runTime: '19:00', longTime: '05:30', runPlace: '', longPlace: '' },
      strength: { on: true, days: [2, 4], time: '19:00' },
      sport: { on: false, name: '', day: 5, time: '08:00', dur: '' },
      breaks: []
    };
  }

  /* Zona HR & pace dari usia / tes 5K */
  function zones(profile) {
    const age = Number(profile.level && profile.level.age);
    if (!age || age < 10 || age > 90) return null;
    const max = 220 - age;
    const z = [.64, .80, .88, .96].map(f => Math.round(max * f));
    return { max, z1: z[0], z2: z[1], z3: z[2], z4: z[3] };
  }
  function paces(profile) {
    const g = DIST[profile.goal.dist] || DIST['21k'];
    const t5 = parseTime(profile.level.fiveK);
    const tgt = parseTime(profile.goal.target);
    const out = { dist: g };
    if (t5 && t5 > 600 && t5 < 5400) {
      const p5 = t5 / 5;
      out.p5 = p5;
      out.easy = [p5 * 1.17, p5 * 1.30];
      out.tempo = p5 * 1.08;
      out.interval = p5 * 0.97;
      out.predict = t5 * Math.pow(g.km / 5, 1.06);
    }
    if (tgt && tgt > 600) { out.target = tgt; out.race = tgt / g.km; }
    else if (out.predict) out.race = out.predict / g.km;
    return out;
  }

  /* Pemilihan hari */
  function arrangeDays(s) {
    const R = clamp(Number(s.runs) || 3, 2, 5);
    const longDay = clamp(Number(s.longDay), 0, 6);
    let days = [...new Set((s.runDays || []).map(Number).filter(d => d >= 0 && d <= 6 && d !== longDay))].sort((a, b) => a - b);
    const need = R - 1;
    // lengkapi bila kurang: pilih hari yang paling jauh dari long run & dari hari lain
    const cand = [1, 3, 4, 0, 2, 5, 6];
    for (const c of cand) { if (days.length >= need) break; if (c !== longDay && !days.includes(c)) days.push(c); }
    days = days.slice(0, need).sort((a, b) => a - b);
    const circ = (a, b) => { const x = Math.abs(a - b); return Math.min(x, 7 - x); };
    let q = days.slice().sort((a, b) => circ(b, longDay) - circ(a, longDay) || a - b)[0];
    let short = null;
    if (days.length >= 3) {
      short = days.filter(d => d !== q).sort((a, b) => ((a - longDay + 7) % 7) - ((b - longDay + 7) % 7))[0];
    }
    return { R, longDay, days, q, short };
  }

  const Q = {
    easy: ['Easy run', 'Lari santai'],
    fartlek: ['Fartlek', 'Pemanasan 10 mnt santai → 6–8× (1 mnt agak cepat / 2 mnt santai) → pendinginan 5–10 mnt.'],
    tanjakan: ['Tanjakan', 'Pemanasan 15 mnt → 6–8× tanjakan 45–60 dtk dengan usaha berat tapi terkontrol, jog/jalan turun → pendinginan. Pilih flyover/jalan menanjak yang aman.'],
    tempo: ['Tempo', 'Pemanasan 2 km → tempo 15–25 mnt (nyaman tapi berat) → pendinginan sisa jarak.'],
    interval: ['Interval', ''],
    pace: ['Pace lomba', '']
  };
  function intervalDesc(dist, phase) {
    if (dist === '5k') return 'Pemanasan 1,5 km → 6–8× 400 m cepat, jeda jog 90 dtk → pendinginan.';
    if (dist === '10k') return 'Pemanasan 2 km → 5–6× 800 m–1 km cepat, jeda jog 2 mnt → pendinginan.';
    return 'Pemanasan 2 km → 4–6× 1 km di usaha berat (Zona 4), jeda jalan/jog 2 mnt → pendinginan.';
  }
  function paceDesc(dist) {
    if (dist === '5k') return 'Pemanasan 1,5 km → 3–4× 1 km di pace lomba 5K, jeda 2 mnt → pendinginan.';
    if (dist === '10k') return 'Pemanasan 2 km → 2× 3 km di pace lomba, jeda 3 mnt → pendinginan.';
    if (dist === '42k') return 'Pemanasan 2 km → 6–10 km di pace lomba maraton → pendinginan.';
    return 'Pemanasan 2 km → 3–6 km di pace lomba → pendinginan.';
  }

  const PHASE_LV = { Fondasi: 0, Membangun: 1, Spesifik: 2, Puncak: 2, Taper: 1, Lomba: 1, 'Tes akhir': 1 };

  function generate(profile, opts) {
    opts = opts || {};
    const P = JSON.parse(JSON.stringify(profile || defaultProfile()));
    const g = DIST[P.goal.dist] || DIST['21k'];
    const isRace = P.goal.type !== 'fitness';
    const start = monday(pd(P.start || key(new Date())));
    let endDate = isRace ? pd(P.goal.raceDate) : addD(start, (clamp(Number(P.goal.weeks) || 12, 4, 40)) * 7 - 1);
    const badDate = !(endDate > start);
    if (badDate) endDate = addD(start, 12 * 7 - 1);
    const lastWeekStart = monday(endDate);
    let N = Math.round(diffD(lastWeekStart, start) / 7) + 1;
    N = clamp(N, 2, 60);
    const warnings = [];
    if (badDate) warnings.push('Tanggal lomba sebelum tanggal mulai. Sementara dibuat program 12 minggu. Cek lagi tanggalnya di Profil.');
    if (N < g.minWeeks) warnings.push(`Waktu ${N} minggu cukup singkat untuk ${g.label}. Jadwal dipadatkan dan target long run dikurangi. Utamakan finis dengan aman.`);
    const T = N >= 18 ? g.taper : N >= 8 ? Math.min(g.taper, 2) : N >= 5 ? 1 : 0;
    const M = Math.max(0, N - 1 - T); // minggu membangun

    // fase
    const phases = [];
    if (M > 0) {
      let f = Math.round(M * .35), b = Math.round(M * .30), s = Math.round(M * .22);
      if (M < 4) { f = 0; b = M; s = 0; }
      let p = M - f - b - s;
      if (p < 0) { s += p; p = 0; }
      if (M >= 6 && p === 0 && s > 1) { s--; p = 1; }
      for (let i = 0; i < f; i++) phases.push('Fondasi');
      for (let i = 0; i < b; i++) phases.push('Membangun');
      for (let i = 0; i < s; i++) phases.push('Spesifik');
      for (let i = 0; i < p; i++) phases.push('Puncak');
    }

    const level = P.level || {};
    const longest = clamp(Number(level.longest) || 3, 1, 45);
    const weeklyNow = clamp(Number(level.weekly) || longest * 2, 0, 150);
    const shortTime = N < g.minWeeks;
    let peakLR = g.peakLR;
    if (shortTime) peakLR = Math.min(peakLR, longest + 1.5 * M + 1);
    peakLR = Math.max(peakLR, Math.min(longest, g.peakLR + 4));
    const peakW = clamp(Math.max(g.peakW, weeklyNow * 1.15), g.peakW, g.peakW * 1.5);
    const LR0 = clamp(rh(longest * .85), 2, peakLR);

    // minggu libur/perjalanan
    const breaks = (P.breaks || []).filter(b => b && b.from && b.to).map(b => ({ label: b.label || 'Libur', from: pd(b.from), to: pd(b.to) })).filter(b => b.to >= b.from);
    const weekBreak = ws => { const we = addD(ws, 6); let best = null, bestN = 0; for (const b of breaks) { const a = b.from > ws ? b.from : ws, z = b.to < we ? b.to : we; const n = diffD(z, a) + 1; if (n > bestN) { bestN = n; best = b; } } return bestN >= 3 ? best : null; };
    const ramadanOf = ws => { const we = addD(ws, 6); for (const [a, b] of RAMADAN) { if (pd(a) <= we && pd(b) >= ws) return [pd(a), pd(b)]; } return null; };

    // deret long run untuk minggu membangun
    const isDeload = i => M >= 6 && i % 4 === 3 && i < M - 2;
    const nd = []; for (let i = 0; i < M; i++) if (!isDeload(i)) nd.push(i);
    const lr = new Array(M).fill(0);
    let prev = LR0, k = 0;
    for (let i = 0; i < M; i++) {
      if (isDeload(i)) { lr[i] = rh(Math.max(2, prev * .75)); continue; }
      const target = nd.length > 1 ? LR0 + (peakLR - LR0) * (k / (nd.length - 1)) : peakLR;
      const cap = prev + 1 + .08 * prev;
      const v = k === 0 ? LR0 : Math.min(target, cap);
      lr[i] = rh(v); prev = v; k++;
    }
    const lrPeak = M ? Math.max(...lr) : LR0;

    // tes
    const firstOf = name => phases.indexOf(name), lastOf = name => phases.lastIndexOf(name);
    const tests = {};
    const addTest = (i, t) => { if (i >= 0 && i < M && !tests[i]) tests[i] = t; };
    if (P.goal.dist === '5k') addTest(lastOf('Membangun') >= 0 ? lastOf('Membangun') : lastOf('Fondasi'), { slot: 'q', name: 'Tes 3K', km: 3 });
    else {
      if (M >= 8) addTest(lastOf('Fondasi'), { slot: 'q', name: 'Tes 5K', km: 5 });
      if (M >= 12 && P.goal.dist !== '42k') addTest(lastOf('Membangun'), { slot: 'q', name: 'Tes 5K', km: 5 });
      if (P.goal.dist === '21k' && firstOf('Spesifik') >= 0) { const a = firstOf('Spesifik'), z = lastOf('Spesifik'); addTest(a + Math.floor((z - a + 1) / 2), { slot: 'long', name: 'Tes 10K', km: 10 }); }
      if (P.goal.dist === '42k') { if (lastOf('Membangun') >= 0) addTest(lastOf('Membangun'), { slot: 'long', name: 'Tes 10K', km: 10 }); const a = firstOf('Spesifik'), z = lastOf('Spesifik'); if (a >= 0) addTest(a + Math.floor((z - a + 1) / 2), { slot: 'long', name: 'Tes Half Marathon', km: 21.1 }); }
      if (P.goal.dist === '10k' && M >= 6 && !Object.keys(tests).length) addTest(lastOf('Fondasi') >= 0 ? lastOf('Fondasi') : 1, { slot: 'q', name: 'Tes 5K', km: 5 });
    }

    const D = arrangeDays(P.schedule || {});
    const sched = P.schedule || {};
    const st = P.strength || {};
    const sp = P.sport || {};
    const pc = paces(P), zn = zones(P);
    const easyTxt = zn ? `HR ≤${zn.z2}` : 'masih bisa ngobrol satu kalimat';
    const estMin = km => km * (pc.easy ? (pc.easy[0] + pc.easy[1]) / 2 : 480) / 60;
    const qCycle = { Membangun: ['fartlek', 'tanjakan'], Spesifik: ['tempo', 'interval', 'pace'], Puncak: ['tempo', 'interval', 'pace'] };
    const qCount = {};

    const weeks = [];
    let prevBreak = false;
    for (let w = 0; w < N; w++) {
      const ws = addD(start, w * 7);
      const isRaceWeek = w === N - 1;
      const isTaper = !isRaceWeek && w >= M;
      const ph = isRaceWeek ? (isRace ? 'Lomba' : 'Tes akhir') : isTaper ? 'Taper' : phases[w];
      const deload = !isTaper && !isRaceWeek && isDeload(w);
      const brk = weekBreak(ws);
      const ram = ramadanOf(ws);
      let LR, W, note = '';
      if (isRaceWeek) { LR = 0; W = 0; }
      else if (isTaper) {
        const t = w - M + 1; // 1..T
        const f = T === 1 ? [.6] : T === 2 ? [.7, .5] : [.75, .6, .45];
        LR = rh(lrPeak * f[t - 1]); W = rh(peakW * [.75, .6, .5][Math.min(t - 1, 2)] * (T === 1 ? .85 : 1));
        note = t === T ? 'Taper: volume turun, intensitas tetap. Tidur cukup.' : 'Taper dimulai: kurangi volume, jaga kaki tetap segar.';
      } else {
        LR = lr[w];
        const p = M > 1 ? w / (M - 1) : 1;
        const share = g.shareA + (g.shareB - g.shareA) * p;
        W = LR / share;
        if (!deload) W = Math.max(W, Math.min(weeklyNow, peakW) * (w < 2 ? .9 : 1));
        W = Math.min(W, peakW * 1.15);
        if (deload) { W *= .8; note = 'Minggu pemulihan: volume turun supaya badan beradaptasi.'; }
        W = rh(W);
      }
      if (brk && !isRaceWeek) { LR = rh(Math.max(2, LR * .55)); W = rh(Math.max(LR + 4, W * .5)); note = `${brk.label}: minggu ringan. 2–3 lari santai cukup, jalan kaki juga dihitung.`; }
      else if (prevBreak && !isRaceWeek && !isTaper) { LR = rh(LR * .85); W = rh(W * .85); note = note || 'Kembali ke ritme setelah libur.'; }
      prevBreak = !!brk;

      const days = Array.from({ length: 7 }, (_, i) => ({ d: addD(ws, i), items: [] }));
      const put = (i, it) => { days[i].items.push(it); };
      const runT = sched.runTime || '19:00', longT = sched.longTime || '06:00';
      const runPl = sched.runPlace || '', longPl = sched.longPlace || '';
      const tst = tests[w];

      if (isRaceWeek) {
        const rd = isRace ? wd(endDate) : D.longDay;
        const raceKm = g.km;
        for (let i = 0; i < 7; i++) {
          const dist = rd - i;
          if (i === rd) {
            put(i, isRace ? { k: 'race', t: P.goal.raceName ? P.goal.raceName : `Lomba ${g.label}`, km: Math.round(raceKm * 10) / 10, time: 'Pagi', place: '', desc: `Hari lomba ${g.label}. Ikuti strategi pace di Panduan, jangan coba hal baru. Cek jam start resmi.` }
              : { k: 'test', t: `Tes ${g.label}`, km: Math.round(raceKm * 10) / 10, time: longT, place: longPl, desc: `Akhir program: lari ${g.label} dengan usaha rata. Catat waktunya!` });
          } else if (i > rd) put(i, { k: 'rest', t: 'Pemulihan', desc: 'Jalan santai, peregangan ringan. Selamat!' });
          else if ((D.days.includes(i) || i === D.longDay) && dist >= 1) {
            if (dist === 1) put(i, { k: 'run', t: 'Shake-out', km: 2, time: runT, place: runPl, desc: '2 km sangat santai + 4 strides pendek (opsional). Siapkan perlengkapan, tidur awal.' });
            else if (dist <= 3) put(i, { k: 'run', t: 'Easy run', km: 3, time: runT, place: runPl, desc: `Lari santai 3 km (${easyTxt}) + 4 strides.` });
            else put(i, { k: 'run', t: 'Easy run', km: g.easyRace, time: i === D.longDay ? longT : runT, place: i === D.longDay ? longPl : runPl, desc: `Lari santai ${nf(g.easyRace)} km (${easyTxt}) + 4 strides. Jaga kaki tetap segar.` });
          } else if (st.on && (st.days || []).includes(i) && dist >= 3 && !days.some(x => x.items.some(it => it.k === 'calis'))) {
            put(i, { k: 'calis', t: 'Mobilitas', ses: 'A', lv: 1, mob: true, time: st.time || '19:00', place: 'Rumah', desc: 'Hanya pemanasan + pendinginan dari tab Latihan, 15 menit. Tanpa beban.' });
          } else if (dist === 1) put(i, { k: 'rest', t: 'Istirahat', desc: 'Siapkan perlengkapan, makan karbo cukup, tidur awal.' });
          else put(i, { k: 'rest', t: 'Istirahat', desc: '' });
        }
      } else {
        // jarak per lari
        const rest = Math.max(0, W - LR);
        const R = D.R;
        let qKm, eKm, sKm = 0, eDays = D.days.filter(d => d !== D.q && d !== D.short);
        if (R <= 2) { qKm = rest; eKm = 0; }
        else if (D.short != null) { sKm = rh(Math.max(2, rest * .22)); qKm = rh(Math.max(3, rest * .42)); eKm = rh(Math.max(2, (rest - sKm - qKm) / Math.max(1, eDays.length))); }
        else { qKm = rh(Math.max(2.5, rest * .5)); eKm = rh(Math.max(2, (rest - qKm) / Math.max(1, eDays.length))); }
        const travel = !!brk;
        // jenis sesi kualitas
        let qt = 'easy';
        if (!travel && !deload) {
          if (ph === 'Taper') qt = (w - M) % 2 === 0 ? 'interval' : 'pace';
          else if (qCycle[ph]) { const ck = ph === 'Puncak' ? 'Spesifik' : ph; qCount[ck] = (qCount[ck] || 0); qt = qCycle[ph][qCount[ck] % qCycle[ph].length]; qCount[ck]++; }
        }
        const strides = (w >= 2 || ph !== 'Fondasi') && !travel;
        const STR = ' Tutup dengan 6× strides 20 dtk (cepat & rileks), jalan 40 dtk di antaranya.';
        const travelNote = travel ? ' Fleksibel: sesuaikan jam & tempat selama perjalanan.' : '';
        // quality day
        if (D.q != null) {
          if (tst && tst.slot === 'q' && !travel) put(D.q, { k: 'test', t: tst.name, km: rh(tst.km + 3), time: runT, place: runPl, desc: `Pemanasan 1,5 km + 4 strides → ${tst.name.replace('Tes ', '')} dengan usaha penuh tapi rata (jangan ngebut di awal) → pendinginan. Catat waktunya untuk kalibrasi pace.` });
          else if (qt === 'easy') put(D.q, { k: 'run', t: 'Easy run', km: qKm, time: runT, place: runPl, desc: `Lari santai ${nf(qKm)} km, ${easyTxt}. Run-walk boleh.${travelNote}` });
          else { const [tt, dd] = Q[qt]; const desc = qt === 'interval' ? intervalDesc(P.goal.dist, ph) : qt === 'pace' ? paceDesc(P.goal.dist) : dd; put(D.q, { k: 'q', qt, t: tt, km: qKm, time: runT, place: runPl, desc: `${nf(qKm)} km total. ${desc}` }); }
        }
        for (const d of eDays) put(d, { k: 'run', t: 'Easy run', km: eKm, time: runT, place: runPl, desc: `Lari santai ${nf(eKm)} km, ${easyTxt}.${strides ? STR : ''}${travelNote}` });
        if (D.short != null) put(D.short, { k: 'run', t: 'Easy run pendek', km: sKm, time: runT, place: runPl, desc: `Lari pemulihan ${nf(sKm)} km, benar-benar pelan (${easyTxt}).${travelNote}` });
        // long run
        if (tst && tst.slot === 'long' && !travel) put(D.longDay, { k: 'test', t: tst.name, km: rh(tst.km + 2), time: longT, place: longPl, desc: `Pemanasan 1 km → ${tst.name.replace('Tes ', '')} dengan usaha lomba yang rata → pendinginan. Gladi perlengkapan & sarapan.` });
        else if (LR > 0) {
          const mins = estMin(LR);
          let d = `Long run ${nf(LR)} km santai (${easyTxt}).`;
          if (!travel && (ph === 'Spesifik' || ph === 'Puncak') && (P.goal.dist === '21k' || P.goal.dist === '42k') && w % 2 === 1) d += ' 2–3 km terakhir di pace lomba.';
          if (mins > 75) d += ' Bawa air/isotonik, kurma atau gel tiap 40–45 mnt.';
          if (ph === 'Puncak' && w === M - 1) d += ' Gladi resik: pakai sepatu, baju, sarapan, dan gel yang sama dengan hari H.';
          put(D.longDay, { k: 'long', t: 'Long run', km: LR, time: longT, place: longPl, desc: d + travelNote });
        }
        // kekuatan
        if (st.on) {
          const sd = (st.days || []).map(Number).filter(x => x >= 0 && x <= 6).sort((a, b) => a - b);
          const lv = PHASE_LV[ph] ?? 1;
          const lite = deload || ph === 'Taper' || travel;
          sd.forEach((d, idx) => { const ses = idx % 2 ? 'B' : 'A'; put(d, { k: 'calis', t: 'Latihan kekuatan ' + ses, ses, lv, lite, time: st.time || '19:00', place: travel ? 'Hotel / bebas' : 'Rumah', desc: (ses === 'A' ? 'Kaki & core' : 'Atas, core & keseimbangan') + (lite ? ' · versi ringan, kurangi 1 set.' : ' · ±30 menit.') + ' Panduan & animasi di tab Latihan.' + (D.days.includes(d) || d === D.longDay ? ' Kerjakan setelah lari.' : '') }); });
        }
        // olahraga lain
        if (sp.on && sp.name && !travel) {
          const d = clamp(Number(sp.day), 0, 6);
          const beforeLong = (D.longDay - d + 7) % 7 === 1;
          put(d, { k: 'sport', t: sp.name, time: sp.time || '', place: '', desc: (sp.dur ? `Durasi ${sp.dur}. ` : '') + (beforeLong ? 'Besok long run: jangan sampai habis tenaga, minum elektrolit.' : 'Jaga intensitas supaya tidak mengganggu sesi lari.') + (ph === 'Taper' ? ' Taper: kurangi durasi.' : '') });
        }
      }
      // istirahat untuk hari kosong
      for (const x of days) if (!x.items.length) x.items.push({ k: 'rest', t: 'Istirahat', desc: 'Tidur cukup. Mobilitas 10 menit kalau mau.' });
      for (const x of days) {
        const dk = key(x.d);
        x.items.forEach(it => { const grp = it.k === 'calis' ? 'calis' : it.k === 'sport' ? 'sport' : it.k === 'rest' ? 'rest' : 'run'; it.id = dk + ':' + grp; });
      }
      const km = Math.round(days.reduce((a, x) => a + x.items.reduce((b, it) => b + (it.k !== 'calis' && it.k !== 'sport' && it.k !== 'rest' ? (it.km || 0) : 0), 0), 0) * 10) / 10;
      let longKm = 0; for (const x of days) for (const it of x.items) if (it.k === 'long' || (it.k === 'test' && x.items && D.longDay === wd(x.d)) || it.k === 'race') longKm = Math.max(longKm, it.km || 0);
      if (!note && w === 0) note = 'Minggu pertama: belajar lari pelan. Konsisten lebih penting dari cepat.';
      if (!note && tst) note = `${tst.name} minggu ini untuk mengukur kemajuan.`;
      if (!note && isRaceWeek) note = isRace ? 'Minggu lomba. Tidur cukup, jangan coba hal baru.' : 'Minggu terakhir program. Tes jarak targetmu!';
      if (!note && ph === 'Membangun' && phases[w - 1] === 'Fondasi') note = 'Fase Membangun: mulai satu sesi kualitas per minggu.';
      if (!note && ph === 'Spesifik' && phases[w - 1] === 'Membangun') note = 'Fase Spesifik: latihan mendekati kebutuhan lomba.';
      if (!note && ph === 'Puncak' && phases[w - 1] !== 'Puncak') note = 'Fase Puncak: volume tertinggi. Jaga tidur & makan.';
      weeks.push({ w: w + 1, start: ws, end: addD(ws, 6), phase: ph, deload, brk: brk ? brk.label : '', ramadan: !!ram, note, km, longKm, target: isRaceWeek ? km : W, days });
    }
    return { weeks, N, start, end: endDate, goal: g, isRace, warnings, zones: zn, paces: pc, days: D, peakLR: lrPeak };
  }

  const api = { DIST, HARI, HARI3, BLN, defaultProfile, generate, zones, paces, parseTime, mmss, hms, key, pd, addD, monday, wd, diffD, fmt, nf, arrangeDays };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Plan = api;
})(typeof window !== 'undefined' ? window : globalThis);
