// Website: church and event pictures download through the browser.
// Never used for family or member photos (not shown on the website).
import { Asset } from 'expo-asset';
import type { ImageSource } from 'expo-image';
import { downloadBlob } from './download';

export async function saveImage(source: ImageSource | number): Promise<'saved' | 'shared' | 'denied'> {
  const uri = typeof source === 'number' ? Asset.fromModule(source).uri : source.uri;
  if (!uri) return 'denied';
  const blob = await (await fetch(uri)).blob();
  downloadBlob(blob, `st-antony-${Date.now().toString(36)}.jpg`);
  return 'saved';
}
