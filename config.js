/* Finisin — pengaturan.
   Isi `firebase` dengan firebaseConfig dari Firebase Console (Project settings → Your apps → Web app).
   Isi `googleClientId` dengan "Web client ID" (Authentication → Sign-in method → Google → Web SDK configuration).
   Nilai-nilai ini memang publik (bukan rahasia); keamanan data diatur oleh Firestore rules. */
window.FINISIN_CONFIG = {
  appName: 'Finisin',
  appUrl: 'https://lprimaw.github.io/finisin/',
  firebase: {
    apiKey: 'AIzaSyAoic-6DmNaGLgB414fwJeNNKPlixB2PSk',
    authDomain: 'finisin.firebaseapp.com',
    projectId: 'finisin',
    storageBucket: 'finisin.firebasestorage.app',
    messagingSenderId: '445003935354',
    appId: '1:445003935354:web:20965aba4f1b9679f0d5c3'
  },
  googleClientId: '445003935354-1vvcjg4m8rrhnqhufeg6mia8l6ik05au.apps.googleusercontent.com'
};
