// Website version of photos.ts. Family and member photos are private and are NOT shown on
// the website (browsers can't block screenshots), so useFamilyPhoto always gives null and the
// editor hides those photo fields. Church pictures (slides, events) can still be uploaded.
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { getStorage, ref, putFile, deleteObject } from '@react-native-firebase/storage';

export const familyPhotoPath = (code: string) => `families/${code}/family.jpg`;
export const memberPhotoPath = (code: string, memberId: string) => `families/${code}/members/${memberId}.jpg`;

export type PhotoSource = 'camera' | 'library';
const MAX_SIDE = 900;

export async function pickPhoto(_source: PhotoSource, aspect: [number, number], maxSide = MAX_SIDE): Promise<string | null | 'denied'> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect, quality: 1 });
  const a = res.canceled ? null : res.assets[0];
  if (!a) return null;
  const ctx = ImageManipulator.manipulate(a.uri);
  if (Math.max(a.width, a.height) > maxSide) ctx.resize(a.width >= a.height ? { width: maxSide } : { height: maxSide });
  const out = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.75 });
  return out.uri;
}

export async function uploadPhoto(path: string, fileUri: string): Promise<void> {
  await putFile(ref(getStorage(), path), fileUri, { contentType: 'image/jpeg', cacheControl: 'private, max-age=0' });
}

export async function deletePhoto(path: string): Promise<void> {
  try { await deleteObject(ref(getStorage(), path)); } catch (e) { console.warn('[photos] delete', (e as Error)?.message); }
}

export async function clearFamilyPhotos(): Promise<void> {}

export function useFamilyPhoto(_path?: string, _version?: number): string | null { return null; }
