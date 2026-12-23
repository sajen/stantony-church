// The website is the web build of this same app. On web, the native-only modules below are
// replaced by stand-ins in src/web/shims (React Native Firebase → the Firebase web SDK).
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const shim = (f) => path.resolve(__dirname, 'src/web/shims', f);
const WEB = {
  '@react-native-firebase/app': shim('app.ts'),
  '@react-native-firebase/auth': shim('auth.ts'),
  '@react-native-firebase/firestore': shim('firestore.ts'),
  '@react-native-firebase/functions': shim('functions.ts'),
  '@react-native-firebase/storage': shim('storage.ts'),
  '@react-native-firebase/analytics': shim('analytics.ts'),
  '@react-native-firebase/messaging': shim('messaging.ts'),
  '@react-native-community/datetimepicker': shim('datetimepicker.tsx')
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && WEB[moduleName]) return { type: 'sourceFile', filePath: WEB[moduleName] };
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
