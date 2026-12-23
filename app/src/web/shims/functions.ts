// Web stand-in for @react-native-firebase/functions.
import './app';
import { connectFunctionsEmulator, getFunctions as fbGetFunctions, type Functions } from 'firebase/functions';
import type { FirebaseApp } from 'firebase/app';
import { useEmulator } from '../firebaseConfig';

const wired = new WeakSet<Functions>();
export function getFunctions(app: FirebaseApp, region: string): Functions {
  const f = fbGetFunctions(app, region);
  if (useEmulator && !wired.has(f)) { wired.add(f); connectFunctionsEmulator(f, 'localhost', 5001); }
  return f;
}
export { httpsCallable } from 'firebase/functions';
