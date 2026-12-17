# St. Antony Church: Mobile App (Expo + Firebase)

React Native app for Android and iOS, built with Expo (development build) and React Native Firebase.

- **App ID:** `in.tbm.stantonychurch` (Android package and iOS bundle ID)
- **Display name:** St. Antony Church
- **Firebase project:** `antonychurch-tbm` (config files already in `firebase-config/`)

> This app uses native Firebase modules, so it does **not** run in the Expo Go app. You need a development build (steps below).

## What's in the app

| Tab / screen | Data from |
|---|---|
| **Home:** header, banner slides, verse of the day, quick actions, Mass timings, upcoming events, admin panel | Slides, Mass timings, events: Firestore. Verse: local |
| **Prayer:** Catholic and St. Antony prayers, reader with A−/A+ and Listen (text-to-speech) | Local (`src/content/prayers.ts`) |
| **Contact:** bank details with Copy, UPI QR (generated from the UPI ID), office contacts, Call, Directions | Firestore `config/church` |
| **About:** history, parish priest, activities, Settings (language, text size, 7 AM verse notification) | History: local. Priest, activities: Firestore |
| **Today:** verse card with share as image, Morning Offering with Listen, novena, today's schedule | Verse, prayer: local. Schedule, novena: Firestore |
| **Family login → profile** (members, subscription status) | Firestore `families/{code}` |
| **Admin:** look up a family by code, create or edit a family and its members | Firestore + Firebase Auth |

All UI text is in `src/i18n/en.ts` and `src/i18n/ta.ts`.

## 1. Before you start

- **Node.js 20+**
- **Firebase setup done:** follow `../firebase-setup/README.md` (rules deployed, data seeded, admin created).
- For Android: **Android Studio** (for an emulator) or an Android phone. For iOS: a **Mac with Xcode**, or use EAS cloud builds (step 3b).
- An **Expo account** (free) for cloud builds: <https://expo.dev/signup>

## 2. Install

```bash
cd app
npm install
npx expo install --fix      # aligns every package with the Expo SDK version
```

**Replace the placeholder photos** in `assets/images/` with the real ones, keeping the same file names:
`antony-icon.jpg`, `antony.jpg`, `altar.jpg`, `priest.jpg`, `exterior.jpg`, `shrine.jpg`, `altar-wide.jpg`.
The app icon (`assets/icon.png`, `adaptive-icon.png`) is cut from `antony.jpg`. The splash shows `antony.jpg` full size (`src/components/SplashOverlay.tsx`); the system splash before it is plain white. Photos behind the shared verse are listed in `SHARE_BACKGROUNDS` in `src/images.ts`.

## 3. Run on a phone

**a) Local build (fastest if Android Studio / Xcode is installed)**
```bash
npx expo run:android     # builds, installs and starts on emulator / USB phone
npx expo run:ios         # Mac only
```

**b) Cloud build with EAS (no Android Studio / Xcode needed)**
```bash
npm install -g eas-cli
eas login
eas build:configure                                      # first time only, links the project
eas build --platform android --profile development       # gives an APK link: install it on the phone
npx expo start --dev-client                              # then open the app on the phone
```
iOS cloud builds need an Apple Developer account (US$99/year): `eas build --platform ios --profile development`.

## 4. Test checklist

1. Home shows the 3 slides, Mass timings and events from Firestore (edit `config/church` in the console: the app updates within seconds).
2. Switch language in **About → ⚙ Settings**; Tamil and English both render with the Noto fonts.
3. Prayer → open a prayer → **A+ / A−** and **Listen** (Tamil speech needs a Tamil voice on the phone: Android has it in Google TTS; on iPhone, Settings → Accessibility → Spoken Content → Voices).
4. Today → **Share as image** → share to WhatsApp, and **Save image**.
5. Tap a church photo → full-size view → download button.
6. Turn the daily verse notification off and on (allow the permission prompt).
7. Profile icon → log in as test family `SAC-0142` with the mobile `9876543210` and the password you gave the seed script.
8. Sign out, log in as `ADMIN` with the admin mobile and password. The admin panel appears on Home. Create a new family (e.g. `SAC-0200`) with a family photo and a member photo, then sign out and log in as that family with a member's own mobile. Photos show, and screenshots of the profile are blocked.
9. Log in with the same mobile on a second phone: the first one signs out.
10. As admin, edit the family → **Reset password**: the family's phones sign out and only the new password works.

## 5. Publish to the stores

1. Replace icon, splash and photos with final versions; bump `version` in `app.json` for each release.
2. Build:
   ```bash
   eas build --platform android --profile production    # .aab for Play Store
   eas build --platform ios --profile production        # for App Store
   ```
3. Submit: `eas submit --platform android` / `eas submit --platform ios` (or upload manually).
4. Store forms you'll need:
   - **Privacy policy URL** (both stores). The app stores family names, dates of birth, sacrament dates, blood group and mobile numbers.
   - **Play Store Data safety**: personal info (name, phone, address, date of birth, religious records), photos, and app activity (Analytics) with a user ID, collected and not shared, for app functionality, encrypted in transit.
   - **App Store privacy labels**: Contact Info + Other User Content, linked to the user, not used for tracking.
   - Families can't sign up in the app; accounts are created by the parish office. The profile screen tells users to contact the office to remove their record.
5. Before launch: delete the test family `SAC-0142`, turn on **App Check** in Firebase, set a billing budget alert.

## Project structure

```
App.tsx                       fonts, providers, splash, notification scheduling
src/
  i18n/en.ts, ta.ts           all UI strings (English / Tamil)
  content/prayers.ts          prayer texts (local)
  content/verses.ts           verse of the day list (local)
  firebase/
    ChurchDataProvider.tsx    live config, slides, events, activities (Firestore)
    AuthProvider.tsx          family / admin sign-in
    families.ts               admin create / update family (secondary Firebase app)
    authHelpers.ts            family code → login email (must match firebase-setup)
    useStorageUrl.ts          Storage path → image URL
  screens/                    Home, Prayer, Contact, About, Today, Reader, Settings, Login, Profile, Editor
  components/                 icons, cards, form fields, lookup + share modals
  navigation/                 tabs + stack
  utils/                      dates, text-to-speech, notifications
assets/                       icon, splash, photos (placeholders)
firebase-config/              google-services.json, GoogleService-Info.plist
```

## Troubleshooting

- **"Native module RNFBAppModule not found" / app closes at start:** you're in Expo Go. Use a development build (step 3).
- **iOS build fails with "non-modular header" errors:** in `app.json`, under `expo-build-properties` → `ios`, add `"forceStaticLinking": ["RNFBApp", "RNFBAuth", "RNFBFirestore", "RNFBStorage"]`, then rebuild.
- **Home is empty:** the seed script hasn't run, or rules aren't deployed. Check Firestore in the console.
- **"The query requires an index":** run `npm run deploy:rules` in `firebase-setup` (deploys the indexes too).
- **Images show placeholders:** Storage isn't set up or the files aren't uploaded. The app falls back to the bundled photos.
- **Type check:** `npm run typecheck` (the app still runs if TypeScript reports a warning).
