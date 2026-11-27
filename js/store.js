/* Finisin — penyimpanan data.
   Mode tamu  : data di localStorage perangkat ini.
   Mode akun  : login Google (Firebase Auth) + Firestore, dokumen users/{uid}. */
(function () {
  'use strict';
  const FB_VER = '13.3.0';
  const GUEST_KEY = 'finisin:guest';
  const OAUTH_KEY = 'finisin:oauth';
  const cfg = window.FINISIN_CONFIG || {};
  const S = { mode: 'none', user: null, data: null, ready: false, cloud: false, error: '', notice: '', busy: false };
  const listeners = new Set();
  let fb = null, unsub = null, saveTimer = null, waitTimer = null;

  const emit = () => listeners.forEach(f => { try { f(S); } catch (e) { console.error(e); } });
  S.on = f => { listeners.add(f); return () => listeners.delete(f); };
  const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const lsDel = k => { try { localStorage.removeItem(k); } catch (e) { } };
  const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

  S.hasGuest = () => { const g = lsGet(GUEST_KEY); return !!(g && g.profile); };
  S.loginAvailable = () => !!(cfg.firebase && cfg.firebase.apiKey);
  S.isStandalone = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  S.isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const appUrl = () => cfg.appUrl || new URL('./', location.href).href;

  S.useGuest = () => {
    S.mode = 'guest'; S.user = null;
    S.data = lsGet(GUEST_KEY) || { v: 1 };
    S.ready = true; emit();
  };

  /* simpan: patch = fungsi yang mengubah data, atau objek untuk digabung */
  S.save = patch => {
    if (!S.data) S.data = { v: 1 };
    if (typeof patch === 'function') patch(S.data); else Object.assign(S.data, patch);
    S.data.updatedAt = Date.now();
    if (S.mode === 'guest' || S.mode === 'none') { S.mode = 'guest'; lsSet(GUEST_KEY, S.data); emit(); return; }
    if (S.mode === 'cloud') { emit(); clearTimeout(saveTimer); saveTimer = setTimeout(flush, 500); }
  };
  async function flush() {
    if (S.mode !== 'cloud' || !fb || !S.user) return;
    const { doc, setDoc } = fb.F;
    try { await setDoc(doc(fb.db, 'users', S.user.uid), JSON.parse(JSON.stringify(S.data))); S.error = ''; }
    catch (e) { S.error = 'Gagal menyimpan ke akun: ' + (e.code || e.message); emit(); }
  }

  S.init = async () => {
    if (!S.loginAvailable()) { if (S.hasGuest()) S.useGuest(); else { S.ready = true; emit(); } return; }
    try {
      const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
      const [Fa, A, F] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
      const app = Fa.initializeApp(cfg.firebase);
      const opts = { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] };
      if (!S.isStandalone()) opts.popupRedirectResolver = A.browserPopupRedirectResolver;
      const auth = A.initializeAuth(app, opts);
      let db;
      try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
      catch (e) { db = F.getFirestore(app); }
      fb = { Fa, A, F, app, auth, db }; S.cloud = true;
      await handleOAuthReturn();
      let firstAuth = true;
      A.onAuthStateChanged(auth, u => {
        if (u) attach(u);
        else {
          detach();
          if (S.hasGuest()) S.useGuest();
          else { S.mode = 'none'; S.user = null; S.data = null; S.ready = true; emit(); }
        }
        firstAuth = false;
      });
    } catch (e) {
      console.error(e);
      S.error = 'Login Google belum bisa dimuat (' + (e.message || e) + '). Kamu tetap bisa pakai mode tanpa akun.';
      if (S.hasGuest()) S.useGuest(); else { S.ready = true; emit(); }
    }
  };

  function attach(u) {
    S.user = { uid: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '' };
    const { doc, onSnapshot, setDoc } = fb.F;
    const ref = doc(fb.db, 'users', u.uid);
    if (unsub) unsub();
    let first = true;
    clearTimeout(waitTimer);
    waitTimer = setTimeout(() => { if (first) { first = false; const keep = S.mode === 'cloud' && S.data; S.mode = 'cloud'; S.data = keep || { v: 1 }; S.ready = true; S.notice = 'Sedang offline. Data akan tersinkron saat ada internet.'; emit(); } }, 9000);
    unsub = onSnapshot(ref, { includeMetadataChanges: false }, snap => {
      if (!snap.exists() && snap.metadata.fromCache && first) return; // tunggu jawaban server
      if (snap.metadata.hasPendingWrites && !first) return; // gema dari simpanan sendiri
      let d = snap.exists() ? snap.data() : null;
      if (first) {
        first = false; clearTimeout(waitTimer);
        if (!d) {
          const g = lsGet(GUEST_KEY);
          d = g && g.profile ? g : { v: 1 };
          if (g && g.profile) setDoc(ref, JSON.parse(JSON.stringify(d))).then(() => { lsDel(GUEST_KEY); S.notice = 'Data dari mode tanpa akun sudah dipindah ke akunmu.'; emit(); }).catch(() => { });
        }
      }
      S.data = d || S.data || { v: 1 }; S.mode = 'cloud'; S.ready = true; emit();
    }, err => {
      first = false; clearTimeout(waitTimer);
      S.error = 'Gagal memuat data akun: ' + (err.code || err.message) + '. Cek pengaturan Firestore (lihat README).';
      S.mode = 'cloud'; S.data = S.data || { v: 1 }; S.ready = true; emit();
    });
  }
  function detach() { if (unsub) { unsub(); unsub = null; } clearTimeout(waitTimer); }

  S.signIn = async () => {
    if (!fb) { S.error = 'Login Google belum diaktifkan di app ini.'; emit(); return; }
    S.error = ''; S.busy = true; emit();
    const { A } = fb;
    try {
      if (S.isStandalone()) { manualGoogle(); return; }
      await A.signInWithPopup(fb.auth, new A.GoogleAuthProvider());
    } catch (e) {
      const c = e.code || '';
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request', 'auth/argument-error'].includes(c) && cfg.googleClientId) { manualGoogle(); return; }
      if (c !== 'auth/popup-closed-by-user') S.error = 'Login gagal: ' + (c || e.message) + (c === 'auth/unauthorized-domain' ? ' (domain belum ditambahkan di Firebase → Authentication → Settings → Authorized domains)' : '');
    } finally { S.busy = false; emit(); }
  };
  function manualGoogle() {
    if (!cfg.googleClientId) { S.busy = false; S.error = 'Login dari app Home Screen butuh "Web client ID" di config.js. Untuk sementara, buka Finisin lewat browser untuk login.'; emit(); return; }
    const nonce = rand(), state = rand();
    lsSet(OAUTH_KEY, { nonce, state, t: Date.now() });
    const p = new URLSearchParams({ client_id: cfg.googleClientId, redirect_uri: appUrl(), response_type: 'id_token', scope: 'openid email profile', nonce, state, prompt: 'select_account' });
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + p.toString();
  }
  async function handleOAuthReturn() {
    const h = location.hash || '';
    if (!h.includes('id_token=') && !h.includes('error=')) return;
    const q = new URLSearchParams(h.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    const saved = lsGet(OAUTH_KEY); lsDel(OAUTH_KEY);
    if (q.get('error')) { S.error = 'Login dibatalkan.'; return; }
    const tok = q.get('id_token');
    if (!tok || !saved || q.get('state') !== saved.state) { S.error = 'Login gagal (sesi login kedaluwarsa). Coba lagi.'; return; }
    try {
      let b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); b += '='.repeat((4 - b.length % 4) % 4);
      const payload = JSON.parse(atob(b));
      if (payload.nonce !== saved.nonce) { S.error = 'Login gagal (nonce tidak cocok). Coba lagi.'; return; }
    } catch (e) { }
    const { A } = fb;
    try { await A.signInWithCredential(fb.auth, A.GoogleAuthProvider.credential(tok)); }
    catch (e) { S.error = 'Login gagal: ' + (e.code || e.message); }
  }

  S.signOut = async () => {
    if (fb && S.user) { try { await flush(); } catch (e) { } await fb.A.signOut(fb.auth); }
    else { S.mode = 'none'; S.data = null; S.ready = true; emit(); }
  };
  S.deleteAll = async () => {
    if (S.mode === 'cloud' && fb && S.user) {
      const { doc, deleteDoc } = fb.F;
      try { await deleteDoc(doc(fb.db, 'users', S.user.uid)); } catch (e) { S.error = 'Gagal menghapus: ' + (e.code || e.message); emit(); return; }
      lsDel(GUEST_KEY);
      await fb.A.signOut(fb.auth);
    } else { lsDel(GUEST_KEY); S.mode = 'none'; S.data = null; emit(); }
  };
  S.leaveGuest = () => { S.mode = 'none'; S.data = null; emit(); };

  window.Store = S;
})();
