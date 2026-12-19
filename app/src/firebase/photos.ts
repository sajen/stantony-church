// Family and member photos. These are private, so no public download URL is ever created:
// the file is read with the signed-in user's own access (storage.rules), kept in the app's
// private cache, and deleted on sign-out.
import { useEffect, useState } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import {
  getStorage, ref, putFile, writeToFile, deleteObject, setMaxUploadRetryTime, setMaxDownloadRetryTime
} from '@react-native-firebase/storage';

const DIR = `${FileSystem.cacheDirectory}family-photos/`;
const MAX_SIDE = 900;

export const familyPhotoPath = (code: string) => `families/${code}/family.jpg`;
export const memberPhotoPath = (code: string, memberId: string) => `families/${code}/members/${memberId}.jpg`;

export type PhotoSource = 'camera' | 'library';

/**
 * Take or choose one photo. Returns a small JPEG's file URI, null if cancelled, or 'denied'
 * when camera access is off. Re-encoding also drops the photo's location data.
 */
export async function pickPhoto(source: PhotoSource, aspect: [number, number], maxSide = MAX_SIDE): Promise<string | null | 'denied'> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return 'denied';
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect, quality: 1 };
  const res = source === 'camera'
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);
  const a = res.canceled ? null : res.assets[0];
  if (!a) return null;

  const ctx = ImageManipulator.manipulate(a.uri);
  if (Math.max(a.width, a.height) > maxSide) ctx.resize(a.width >= a.height ? { width: maxSide } : { height: maxSide });
  const out = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.75 });
  return out.uri;
}

export async function uploadPhoto(path: string, fileUri: string): Promise<void> {
  const storage = getStorage();
  await setMaxUploadRetryTime(storage, 30000);
  await putFile(ref(storage, path), fileUri, { contentType: 'image/jpeg', cacheControl: 'private, max-age=0' });
}

/** Best effort: the record no longer points at the file, so a failure here is not shown. */
export async function deletePhoto(path: string): Promise<void> {
  try { await deleteObject(ref(getStorage(), path)); } catch (e) { console.warn('[photos] delete', (e as Error)?.message); }
}

export async function clearFamilyPhotos(): Promise<void> {
  await FileSystem.deleteAsync(DIR, { idempotent: true }).catch(() => {});
}

/** Local file URI for a private photo, or null while loading / when there is none. */
export function useFamilyPhoto(path?: string, version?: number): string | null {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    setUri(null);
    if (!path) return;
    let alive = true;
    (async () => {
      const file = `${DIR}${path.replace(/[^A-Za-z0-9._-]/g, '_').replace(/\.jpg$/, '')}_${version || 0}.jpg`;
      try {
        if (!(await FileSystem.getInfoAsync(file)).exists) {
          await FileSystem.makeDirectoryAsync(DIR, { intermediates: true }).catch(() => {});
          const storage = getStorage();
          await setMaxDownloadRetryTime(storage, 30000);
          // Download under another name first, so a broken download is never shown later.
          const part = `${file}.${Math.random().toString(36).slice(2)}.part`;
          await writeToFile(ref(storage, path), part);
          await FileSystem.moveAsync({ from: part, to: file });
        }
        if (alive) setUri(file);
      } catch (e) {
        console.warn('[photos]', (e as { code?: string })?.code || (e as Error)?.message);
      }
    })();
    return () => { alive = false; };
  }, [path, version]);

  return uri;
}
