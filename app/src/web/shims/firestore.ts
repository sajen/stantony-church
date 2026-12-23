// Web stand-in for @react-native-firebase/firestore. The app uses the modular API, which matches
// the Firebase web SDK, so this mostly re-exports it.
import './app';
import { getApp } from 'firebase/app';
import {
  connectFirestoreEmulator, getFirestore as fbGetFirestore, initializeFirestore, memoryLocalCache, type Firestore
} from 'firebase/firestore';
import { useEmulator } from '../firebaseConfig';

let db: Firestore | null = null;
export function getFirestore(): Firestore {
  if (db) return db;
  try {
    // Memory only: on a shared computer no family data may stay in the browser after sign-out.
    db = initializeFirestore(getApp(), { localCache: memoryLocalCache() });
  } catch {
    db = fbGetFirestore(getApp());
  }
  if (useEmulator) connectFirestoreEmulator(db, 'localhost', 8080);
  return db;
}
export {
  doc, collection, query, where, orderBy, limit, onSnapshot, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  serverTimestamp, Timestamp, writeBatch, arrayUnion, arrayRemove, deleteField
} from 'firebase/firestore';
export declare namespace FirebaseFirestoreTypes {
  type DocumentSnapshot = import('firebase/firestore').DocumentSnapshot;
  type QueryDocumentSnapshot = import('firebase/firestore').QueryDocumentSnapshot;
}
