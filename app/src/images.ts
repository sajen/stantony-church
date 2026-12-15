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
