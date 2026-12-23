// Firebase settings for the website. These are public identifiers (every web app ships them);
// access is controlled by firestore.rules and storage.rules.
// From the web app "St. Antony Church Web" registered in the Firebase console (Project settings → Your apps).
export const firebaseConfig = {
  apiKey: 'AIzaSyB1lKHjEZ7VtyvpUrgF9w7l9c9A9icCjJ0',
  appId: '1:173968813595:web:cc902632112a85cf9992be',
  authDomain: 'antonychurch-tbm.firebaseapp.com',
  projectId: 'antonychurch-tbm',
  storageBucket: 'antonychurch-tbm.firebasestorage.app',
  messagingSenderId: '173968813595'
};

/** Local test build: EXPO_PUBLIC_USE_EMULATOR=1 talks to the Firebase emulators on this computer. */
export const useEmulator = process.env.EXPO_PUBLIC_USE_EMULATOR === '1';
