// Pictures bundled with the app. Replace the files in assets/images with the real
// church photos (same file names) before building. Slide and priest photos can also
// be uploaded to Firebase Storage; these files are then only used as a fallback.

export const IMG = {
  antonyIcon: require('../assets/images/antony-icon.jpg'),
  antony: require('../assets/images/antony.jpg'),
  altar: require('../assets/images/altar.jpg'),
  priest: require('../assets/images/priest.jpg'),
  slides: [
    require('../assets/images/exterior.jpg'),
    require('../assets/images/shrine.jpg'),
    require('../assets/images/altar-wide.jpg')
  ]
};

// Backgrounds for the "Share as image" verse card: one is picked at random each time.
// To add more, put the photos in assets/images/share/ and add a line for each one here.
// Square or portrait photos of 1080 px or more look best; the verse is written over the lower half.
export const SHARE_BACKGROUNDS: number[] = [
  require('../assets/images/exterior.jpg'),
  require('../assets/images/altar.jpg'),
  require('../assets/images/altar-wide.jpg'),
  require('../assets/images/shrine.jpg')
];

/** Random index into SHARE_BACKGROUNDS, different from the previous one when possible. */
export function randomShareBackground(previous: number): number {
  const n = SHARE_BACKGROUNDS.length;
  if (n < 2) return 0;
  const i = Math.floor(Math.random() * (n - 1));
  return i >= previous && previous >= 0 ? i + 1 : i;
}
