// Turns a Cloud Storage path ("slides/welcome.jpg") into a download URL.
// URLs are kept in memory; expo-image caches the image itself on disk.
import { useEffect, useState } from 'react';
import { getStorage, ref, getDownloadURL } from '@react-native-firebase/storage';

const cache = new Map<string, string | null>();

export function useStorageUrl(path?: string | null): string | null {
  const [url, setUrl] = useState<string | null>(path ? cache.get(path) ?? null : null);

  useEffect(() => {
    if (!path) { setUrl(null); return; }
    if (cache.has(path)) { setUrl(cache.get(path) ?? null); return; }
    let alive = true;
    getDownloadURL(ref(getStorage(), path))
      .then((u) => { cache.set(path, u); if (alive) setUrl(u); })
      .catch((e) => {
        // Missing image or Storage not set up yet: fall back to the bundled picture.
        console.warn('[storage]', path, e?.code || e?.message);
        cache.set(path, null);
        if (alive) setUrl(null);
      });
    return () => { alive = false; };
  }, [path]);

  return url;
}
