// Web stand-in for @react-native-firebase/auth.
import './app';
import { getApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth as fbGetAuth, type Auth } from 'firebase/auth';
import { useEmulator } from '../firebaseConfig';

const wired = new WeakSet<Auth>();
export function getAuth(app: FirebaseApp = getApp()): Auth {
  const a = fbGetAuth(app);
  if (useEmulator && !wired.has(a)) { wired.add(a); connectAuthEmulator(a, 'http://localhost:9099', { disableWarnings: true }); }
  return a;
}
export { onAuthStateChanged, signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
