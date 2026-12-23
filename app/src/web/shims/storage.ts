// Web stand-in for @react-native-firebase/storage. putFile takes a picked image's URI
// (blob: or data:) and uploads its bytes. Family photos are not shown on the website.
import './app';
import { getApp } from 'firebase/app';
import {
  connectStorageEmulator, getStorage as fbGetStorage, uploadBytes, type FirebaseStorage, type StorageReference,
  type UploadMetadata
} from 'firebase/storage';
import { useEmulator } from '../firebaseConfig';

let st: FirebaseStorage | null = null;
export function getStorage(): FirebaseStorage {
  if (st) return st;
  st = fbGetStorage(getApp());
  if (useEmulator) connectStorageEmulator(st, 'localhost', 9199);
  return st;
}
export async function putFile(r: StorageReference, uri: string, meta?: UploadMetadata) {
  const blob = await (await fetch(uri)).blob();
  return uploadBytes(r, blob, meta);
}
export async function writeToFile(): Promise<never> { throw new Error('Not available on the website'); }
export async function setMaxUploadRetryTime(s: FirebaseStorage, ms: number) { s.maxUploadRetryTime = ms; }
export async function setMaxDownloadRetryTime(s: FirebaseStorage, ms: number) { s.maxOperationRetryTime = ms; }
export { ref, getDownloadURL, deleteObject } from 'firebase/storage';
