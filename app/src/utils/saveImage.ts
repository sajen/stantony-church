// Saves a church or event picture (bundled or from Firebase Storage) to the phone's photos.
// Never use this for family or member photos: those must not leave the app.
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Image, type ImageSource } from 'expo-image';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export async function saveImage(source: ImageSource | number): Promise<'saved' | 'shared' | 'denied'> {
  // Loading through expo-image works the same for bundled files, cached files and URLs.
  const image = await Image.loadAsync(source);
  const rendered = await ImageManipulator.manipulate(image).renderAsync();
  const { uri } = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.95 });

  const perm = await MediaLibrary.requestPermissionsAsync(true);
  if (perm.granted) {
    try { await MediaLibrary.saveToLibraryAsync(uri); return 'saved'; } catch (e) { console.warn('[save-image]', (e as Error)?.message); }
  }
  // No photo access: offer the share sheet, which can save to Files / Drive.
  if (!(await Sharing.isAvailableAsync())) return 'denied';
  await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', UTI: 'public.jpeg' });
  return 'shared';
}
