# Finisin

**It's my running era ✨** · *Start boleh pelan, yang penting finisin.*

Web app (PWA) untuk menyusun jadwal lari & latihan kekuatan yang menyesuaikan tujuan tiap orang, dari 5K sampai maraton.
User mengisi form (tujuan, tanggal lomba, kondisi sekarang, hari & jam latihan, olahraga lain, libur), lalu jadwalnya dibuat otomatis.

- **Hari ini**: sesi hari ini, centang selesai, catat jarak & waktu
- **Jadwal**: semua minggu sampai hari lomba
- **Latihan**: latihan kekuatan dengan animasi 3D, level mengikuti fase
- **Progres**: target vs selesai per minggu, perjalanan long run
- **Panduan**: intensitas (HR & pace personal), makan, strategi hari H

Link: https://lprimaw.github.io/finisin/

## Mode data

- **Tanpa akun**: data di localStorage perangkat (langsung jalan).
- **Login Google**: Firebase Auth + Firestore, dokumen `users/{uid}`, hanya bisa dibaca pemiliknya (`firestore.rules`).

## Setup login Google (Firebase, gratis)

1. Buka https://console.firebase.google.com → **Create a project** → nama `finisin` → Google Analytics boleh dimatikan.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**. Pilih support email lalu **Save**.
   Buka lagi baris Google → bagian **Web SDK configuration** → salin **Web client ID**.
3. **Authentication → Settings → Authorized domains → Add domain** → `lprimaw.github.io`.
4. **Build → Firestore Database → Create database** → lokasi `asia-southeast2 (Jakarta)` → **production mode**.
   Tab **Rules** → tempel isi `firestore.rules` → **Publish**.
5. ⚙️ **Project settings → General → Your apps → ikon Web (</>)** → nama `Finisin` (Hosting tidak usah dicentang) → **Register app** → salin objek `firebaseConfig`.
6. Supaya login juga jalan dari ikon Home Screen iPhone: buka https://console.cloud.google.com/apis/credentials (pilih project `finisin`)
   → **OAuth 2.0 Client IDs → Web client (auto created by Google Service)** →
   - **Authorized JavaScript origins**: tambah `https://lprimaw.github.io`
   - **Authorized redirect URIs**: tambah `https://lprimaw.github.io/finisin/`
   → **Save**.
7. Isi `config.js`:

```js
window.FINISIN_CONFIG = {
  appName: 'Finisin',
  appUrl: 'https://lprimaw.github.io/finisin/',
  firebase: { apiKey: '...', authDomain: 'finisin-xxxx.firebaseapp.com', projectId: 'finisin-xxxx', storageBucket: '...', messagingSenderId: '...', appId: '...' },
  googleClientId: 'xxxx.apps.googleusercontent.com'
};
```

Nilai `firebaseConfig` dan Web client ID memang publik (bukan rahasia); keamanan data diatur Firestore rules.

## Catatan teknis

- Static site, tanpa build step. Hosting: GitHub Pages (branch `main`, folder root).
- Login di browser biasa: `signInWithPopup`. Di app Home Screen (standalone) login lewat redirect Google langsung
  (`response_type=id_token`) lalu `signInWithCredential`, karena popup tidak bisa dipakai di mode standalone iOS.
- Figur 3D: three.js r128 + model `Xbot.glb` dari contoh three.js (dimuat dari jsDelivr saat tab Latihan dibuka).
- Jadwal dibuat di `js/plan.js` (bisa dites di Node: `node -e "const P=require('./js/plan.js');console.log(P.generate(P.defaultProfile()).N)"`).
- Jadwal ini disusun dengan aturan umum latihan lari, bukan pengganti pelatih atau dokter.
