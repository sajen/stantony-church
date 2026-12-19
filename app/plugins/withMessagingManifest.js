// Android: expo-notifications and @react-native-firebase/messaging both set the default colour
// and channel of pushed notifications, which stops the build. Keep the app's own values.
const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

const PREFIX = 'com.google.firebase.messaging.default_notification_';

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    AndroidConfig.Manifest.ensureToolsAvailable(c.modResults);
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(c.modResults);
    const set = (key, attr, value) => {
      const name = PREFIX + key;
      app['meta-data'] = (app['meta-data'] || []).filter((m) => m.$['android:name'] !== name);
      app['meta-data'].push({ $: { 'android:name': name, [attr]: value, 'tools:replace': attr } });
    };
    set('color', 'android:resource', '@color/notification_icon_color');
    set('channel_id', 'android:value', 'announcements');
    return c;
  });
