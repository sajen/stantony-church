/** Only used on the website (download.web.ts); phones save and share through expo-sharing. */
export function downloadBlob(_blob: Blob, _name: string) {
  throw new Error('downloadBlob is web only');
}
