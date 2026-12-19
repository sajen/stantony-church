// Files are read and written as base64 (expo-file-system).
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function fromBase64(s: string): Uint8Array {
  const clean = s.replace(/[^A-Za-z0-9+/]/g, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let bits = 0, acc = 0, n = 0;
  for (let i = 0; i < clean.length; i++) {
    acc = ((acc << 6) | ABC.indexOf(clean[i])) & 0xffffff;
    bits += 6;
    if (bits >= 8) { bits -= 8; out[n++] = (acc >> bits) & 255; }
  }
  return out;
}

export function toBase64(b: Uint8Array): string {
  const out: string[] = [];
  for (let i = 0; i < b.length; i += 3) {
    const x = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    out.push(ABC[x >> 18], ABC[(x >> 12) & 63], i + 1 < b.length ? ABC[(x >> 6) & 63] : '=', i + 2 < b.length ? ABC[x & 63] : '=');
  }
  return out.join('');
}
