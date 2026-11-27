/* Finisin — pengaturan.
   Isi `firebase` dengan firebaseConfig dari Firebase Console (Project settings → Your apps → Web app).
   Isi `googleClientId` dengan "Web client ID" (Authentication → Sign-in method → Google → Web SDK configuration).
   Nilai-nilai ini memang publik (bukan rahasia); keamanan data diatur oleh Firestore rules. */
window.FINISIN_CONFIG = {
  appName: 'Finisin',
  appUrl: 'https://lprimaw.github.io/finisin/',
  firebase: null,
  googleClientId: ''
};
