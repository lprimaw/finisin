/* Finisin — impor riwayat dari arsip Strava ("Download your data" → activities.csv / ZIP).
   Tanpa API Strava: semua diproses di perangkat user, tidak ada yang dikirim ke server lain. */
(function () {
  'use strict';
  const JSZIP_URL = 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';
  const RUN_TYPES = /^(run|trail run|virtual run|treadmill|lari)$/i;

  function loadScript(src) {
    return new Promise((res, rej) => {
      if (window.JSZip) return res();
      const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error('Gagal memuat pembaca ZIP. Cek koneksi internet.'));
      document.head.appendChild(s);
    });
  }

  /* CSV dengan kutip, koma & baris baru di dalam kolom */
  function parseCSV(text) {
    const rows = []; let row = [], f = '', q = false;
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter(r => r.length > 1 || (r[0] || '').trim() !== '');
  }

  const num = v => { if (v == null) return NaN; const s = String(v).trim().replace(/\s/g, ''); if (!s) return NaN; return Number(/,\d{1,2}$/.test(s) && !/\./.test(s) ? s.replace(',', '.') : s.replace(/,/g, '')); };
  const pad = n => String(n).padStart(2, '0');
  const localKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  /* "Nov 26, 2026, 12:33:54 PM" (UTC) → Date */
  function parseDate(s) {
    s = String(s || '').trim(); if (!s) return null;
    const MO = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
    const m1 = s.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?$/i);
    if (m1 && MO[m1[1].toLowerCase()] != null) {
      let h = +m1[4]; const ap = (m1[7] || '').toUpperCase();
      if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
      return new Date(Date.UTC(+m1[3], MO[m1[1].toLowerCase()], +m1[2], h, +m1[5], +(m1[6] || 0)));
    }
    let d = new Date(s.replace(/,(\s*\d{1,2}:\d{2})/, '$1') + ' UTC');
    if (isNaN(d)) d = new Date(s + (/Z|UTC|[+-]\d{2}:?\d{2}$/.test(s) ? '' : ' UTC'));
    if (isNaN(d)) { const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/); if (m) d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0))); }
    return isNaN(d) ? null : d;
  }

  function fromRows(rows) {
    if (!rows.length) throw new Error('File kosong.');
    const H = rows[0].map(h => h.trim().toLowerCase());
    const all = n => H.reduce((a, h, i) => (h === n ? a.concat(i) : a), []);
    const iDate = H.indexOf('activity date'), iType = H.indexOf('activity type'), iName = H.indexOf('activity name');
    if (iDate < 0 || iType < 0) throw new Error('Ini bukan activities.csv dari Strava (kolom "Activity Date" / "Activity Type" tidak ada).');
    const dists = all('distance'), elap = all('elapsed time'), iMov = H.indexOf('moving time'), iFile = H.indexOf('filename');
    const out = [];
    for (const r of rows.slice(1)) {
      const type = (r[iType] || '').trim(); const start = parseDate(r[iDate]); if (!start) continue;
      let m = NaN;
      if (dists.length > 1) m = num(r[dists[dists.length - 1]]);           // kolom kedua = meter
      if (!(m > 0) && dists.length) { const k = num(r[dists[0]]); if (k > 0) m = k > 300 ? k : k * 1000; } // kolom pertama = km
      const el = elap.length ? num(r[elap[elap.length - 1]]) || num(r[elap[0]]) : NaN;
      let sec = iMov >= 0 ? num(r[iMov]) : NaN;
      if (!(sec > 0) && elap.length) sec = num(r[elap[elap.length - 1]]);
      if (!(sec > 0) && elap.length) sec = num(r[elap[0]]);
      out.push({ start, date: localKey(start), type, name: iName >= 0 ? (r[iName] || '').trim() : '', m: m > 0 ? m : 0, sec: sec > 0 ? Math.round(sec) : 0, el: el > 0 ? Math.round(el) : 0, recorded: iFile >= 0 ? !!(r[iFile] || '').trim() : true });
    }
    return out;
  }

  /* Satu lari yang tercatat dua kali (rekaman jam + input manual) → simpan satu saja */
  function dedupe(runs) {
    runs = runs.slice().sort((a, b) => a.start - b.start); const keep = [];
    for (const r of runs) {
      const p = keep[keep.length - 1];
      if (p && p.date === r.date && Math.abs(r.start - p.start) < 15 * 60000) {
        const better = (r.recorded && !p.recorded) || (r.recorded === p.recorded && r.m > p.m);
        if (better) keep[keep.length - 1] = r; continue;
      }
      keep.push(r);
    }
    return keep;
  }

  function summarize(acts) {
    // jalan/hiking yang tercatat sebagai Run: lebih lambat dari 10:00/km dan banyak berhenti
    const hike = a => a.sec && a.m && a.sec / (a.m / 1000) > 600 && a.el && a.sec / a.el < 0.75;
    const cand = acts.filter(a => RUN_TYPES.test(a.type) && a.m > 0);
    const walks = cand.filter(hike).length;
    const runs = dedupe(cand.filter(a => !hike(a)));
    const logs = {};
    for (const r of runs) {
      const L = logs[r.date] || (logs[r.date] = { km: 0, sec: 0, n: 0, src: 'strava' });
      L.km += r.m / 1000; L.sec += r.sec; L.n++;
    }
    for (const k in logs) { logs[k].km = Math.round(logs[k].km * 100) / 100; if (!logs[k].sec) logs[k].sec = null; }
    const other = {}; for (const a of acts) if (!RUN_TYPES.test(a.type)) (other[a.date] = other[a.date] || []).push(a.type.toLowerCase());
    const dates = Object.keys(logs).sort();
    return { logs, other, count: runs.length, days: dates.length, totalKm: Math.round(runs.reduce((s, r) => s + r.m, 0) / 100) / 10, from: dates[0] || null, to: dates[dates.length - 1] || null, skipped: acts.length - runs.length, walks };
  }

  async function readFile(file) {
    const name = (file.name || '').toLowerCase();
    let text;
    if (name.endsWith('.zip') || file.type === 'application/zip') {
      await loadScript(JSZIP_URL);
      const zip = await window.JSZip.loadAsync(file);
      const entry = Object.values(zip.files).find(f => /(^|\/)activities\.csv$/i.test(f.name));
      if (!entry) throw new Error('activities.csv tidak ditemukan di dalam ZIP.');
      text = await entry.async('string');
    } else text = await file.text();
    return summarize(fromRows(parseCSV(text)));
  }

  window.StravaImport = { readFile, parseCSV, fromRows, summarize, dedupe };
})();
