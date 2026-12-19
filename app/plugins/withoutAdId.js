// iOS: install Google Analytics without Apple's advertising ID, so the app needs no
// tracking permission prompt. (Android does the same through blockedPermissions.)
const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

const LINE = '$RNFirebaseAnalyticsWithoutAdIdSupport = true';

module.exports = (config) =>
  withDangerousMod(config, ['ios', (c) => {
    const file = path.join(c.modRequest.platformProjectRoot, 'Podfile');
    const podfile = fs.readFileSync(file, 'utf8');
    if (!podfile.includes(LINE)) fs.writeFileSync(file, `${LINE}\n${podfile}`);
    return c;
  }]);
