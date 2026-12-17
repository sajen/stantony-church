# St. Antony Church App: Firebase Setup

Firestore security rules, Storage rules, indexes, and a seed script that loads the church content from the approved UI. Follow the steps in order; about 30 minutes in total.

```
firebase-setup/
├── firebase.json            # points the Firebase CLI at the files below
├── firestore.rules          # who can read/write each collection
├── firestore.indexes.json   # indexes for slides, events, families queries
├── storage.rules            # image upload/read rules
├── package.json
└── scripts/
    ├── seed.js              # writes the initial data + admin + sample family
    ├── seed-data.js         # the data itself (edit FILL_ME values here)
    └── auth-helpers.js      # family code → login email (reuse in the app)
```

## 1. Create the Firebase project

Already done: your project is **`antonychurch-tbm`** (set in `.firebaserc`, so `firebase use --add` in step 5 can be skipped). Use `antonychurch-tbm` wherever this guide says `<project-id>`.

## 2. Turn on the services

| Service | Where | Settings |
|---|---|---|
| **Authentication** | Build → Authentication → Get started | Enable **Email/Password** only. Leave "Email link" off. |
| **Firestore** | Build → Firestore Database → Create database | Location **asia-south1 (Mumbai)**. Start in **production mode**. The location can't be changed later. |
| **Storage** | Build → Storage → Get started | Needs the **Blaze** (pay-as-you-go) plan. Pick location **US-CENTRAL1** (or US-EAST1 / US-WEST1); only those keep the no-cost usage tier. Images are cached on the phone, so the US location doesn't slow the app. Production mode. |

> **About Blaze:** Firebase no longer offers Cloud Storage on the free Spark plan. Blaze still includes the same free usage; you pay only above it, which a parish app is unlikely to reach. Set a **budget alert** (e.g. ₹100) in Google Cloud Billing after upgrading.
> If you'd rather stay on Spark, skip Storage: bundle the slide and priest images in the app and switch to Storage later.

## 3. Register the apps (needed for the React Native app)

Already done for `in.tbm.stantonychurch`; both files are in the app's `firebase-config/` folder.

## 4. Fill in the parish details

Open `scripts/seed-data.js` and replace every `FILL_ME`:
- `contact.phone`, `contact.email`, `contact.lat`, `contact.lng` (from Google Maps: right-click the church → copy coordinates)
- `donation.accountName`, `accountNo`, `ifsc`, `bankBranch`, `upiId`

Also check Mass timings, events, activities and the priest's name. The seed script warns you if any `FILL_ME` is left.

## 5. Deploy the rules and indexes

```bash
npm install -g firebase-tools
firebase login
npm run deploy:rules
```
On the first Storage deploy the CLI asks to let Storage rules read Firestore (used to check who is an admin). Answer **Yes**.

Deploy the password-reset function (Blaze plan) with `npm run deploy:functions`. When deploying the Storage rules, answer **yes** if the CLI asks to let Storage read Firestore: the family photo rules need it. `npm run test:rules` tests the rules and the function locally (Java 21+).

**Analytics:** Firebase console → Project settings → Integrations → Google Analytics → Enable. Then download both app config files again into `app/firebase-config/`.

**Event pictures:** upload to Storage under `events/` and set `imagePath` (e.g. `events/feast.jpg`) on the event document.

## 6. Load the data

1. Project settings → **Service accounts** → **Generate new private key**. Save it as `service-account.json` in this folder. **Never commit or share this file.** It has full access to the project.
2. Run:

```bash
npm install
export GOOGLE_APPLICATION_CREDENTIALS=./service-account.json

node scripts/seed.js --project <project-id> \
  --admin-mobile 9XXXXXXXXX \
  --admin-password '<strong admin password>' \
  --family-password '<password for test family SAC-0142>'
```

Optional image upload: put `welcome.jpg`, `feast.jpg`, `novena.jpg`, `priest.jpg` and `exterior.jpg` in a folder and add `--images ./seed-images`.

To preview without writing anything, add `--dry-run`.

**What it creates**

| Path | Contents |
|---|---|
| `config/church` | Priest, contact, donation, Mass summary, daily schedule, novena |
| `slides/*` | 3 home banner slides |
| `events/*` | Advent (29 Nov 2026), Christmas Vigil (24 Dec 2026), Feast (13 Jun 2027) |
| `activities/*` | 8 church activities |
| `admins/{uid}` | The parish office admin (login code `ADMIN`) |
| `families/SAC-0142` | Test family (only if `--family-password` is given). Delete it before launch. |

The script is safe to rerun: it overwrites the same documents and reuses existing logins.

## 7. How login works

The UI asks for **family code + mobile + password**. Firebase Auth needs an email, so the code becomes a hidden email (`SAC-0142` → `sac-0142@family.stantonychurch.app`, see `auth-helpers.js`). In the app:

1. `signInWithEmailAndPassword(codeToEmail(code), password)`
2. If `admins/{uid}` exists → admin mode.
3. Otherwise read `families/{code}` and check the mobile number matches; if not, sign out and show the error.

**Admin creating a family** (in the app): create the login on a *secondary* Firebase app instance so the admin stays signed in, then save `families/{code}` with the new `uid`:

```js
const secondary = await firebase.initializeApp(firebase.app().options, 'secondary');
const { user } = await secondary.auth().createUserWithEmailAndPassword(codeToEmail(code), initialPassword);
await secondary.auth().signOut();
await firestore().doc(`families/${code}`).set({ ...family, uid: user.uid });
```

**Adding another admin later:** create the user in Authentication → Users (email `admin2@family.stantonychurch.app`), copy its UID, then in Firestore add document `admins/<UID>` with `code`, `name`, `mobile`.

**Any member can log in** with the family code, the family password and the mobile in their own member record. Each member has one active phone: `families/{CODE}/sessions/{mobile}`.

**Resetting a family password:** in the app, as admin: open the family → edit → **Reset password**. This calls the `resetFamilyPassword` Cloud Function (`functions/index.js`), which checks that the caller is an admin, changes the password in Firebase Auth and signs out all the family's phones. Passwords are never stored in Firestore.

## 8. Test with the emulator (optional, recommended before launch)

```bash
npm run emulators
# in another terminal
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
node scripts/seed.js --project demo-stantony --admin-mobile 9000000001 \
  --admin-password admin1234 --family-password family1234
```
Open the Emulator UI at <http://127.0.0.1:4000> and check the rules: a signed-out user can read `config/church` but not `families/SAC-0142`.

## 9. Before going live

- Delete the test family `SAC-0142` and its Auth user.
- Turn on **App Check** (Play Integrity for Android, App Attest for iOS) so only your app can call Firebase.
- Set a **budget alert** in Google Cloud Billing.
- Add 2-step verification on every Google account that owns the Firebase project.
