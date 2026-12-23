// Web stand-in for @react-native-firebase/app (see metro.config.js).
import { getApp as fbGetApp, getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '../firebaseConfig';

if (!getApps().some((a) => a.name === '[DEFAULT]')) initializeApp(firebaseConfig);

export const getApp = (name?: string) => fbGetApp(name);
export { getApps, initializeApp };
export type { FirebaseApp } from 'firebase/app';
