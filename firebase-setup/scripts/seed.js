#!/usr/bin/env node
// Seeds Firestore (and optionally Cloud Storage) for the St. Antony Church App.
//
// Usage (see README.md for the full setup):
//   export GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
//   node scripts/seed.js --project <firebase-project-id> \
//        --admin-mobile 9000000001 --admin-password '<strong password>' \
//        [--family-password '<password for sample family SAC-0142>'] \
//        [--images ./seed-images] [--bucket <bucket name>] [--dry-run]
//
// Safe to run more than once: documents are overwritten with the same IDs,
// and existing Auth users are reused (their password is updated).

const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const data = require('./seed-data');
const { normalizeCode, codeToEmail } = require('./auth-helpers');

const { values: args } = parseArgs({
  options: {
    project: { type: 'string' },
    bucket: { type: 'string' },
    'admin-code': { type: 'string', default: 'ADMIN' },
    'admin-name': { type: 'string', default: 'Parish Office' },
    'admin-mobile': { type: 'string' },
    'admin-password': { type: 'string' },
    'family-password': { type: 'string' },
    images: { type: 'string' },
    'dry-run': { type: 'boolean', default: false }
  }
});

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

function checkPassword(label, pw) {
  if (pw && pw.length < 8) fail(`${label} must be at least 8 characters.`);
}

function findFillMe(obj, trail = 'config/church') {
  const hits = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = `${trail}.${k}`;
    if (v === 'FILL_ME') hits.push(p);
    else if (v && typeof v === 'object' && !(v instanceof Date)) hits.push(...findFillMe(v, p));
  }
  return hits;
}

async function upsertAuthUser(auth, code, password, displayName) {
  const email = codeToEmail(code);
  try {
    const user = await auth.getUserByEmail(email);
    if (password) await auth.updateUser(user.uid, { password, displayName });
    return user.uid;
  } catch (e) {
    if (e.code !== 'auth/user-not-found') throw e;
    if (!password) fail(`No Auth user for ${code} yet; a password is required to create it.`);
    const user = await auth.createUser({ email, password, displayName, emailVerified: true });
    return user.uid;
  }
}

async function main() {
  if (!args.project) fail('--project <firebase-project-id> is required.');
  if (!args['admin-mobile']) fail('--admin-mobile is required.');
  checkPassword('--admin-password', args['admin-password']);
  checkPassword('--family-password', args['family-password']);

  const pending = findFillMe(data.church);
  if (pending.length) {
    console.warn('⚠ These fields still say FILL_ME (edit scripts/seed-data.js):');
    pending.forEach((p) => console.warn(`   - ${p}`));
  }

  if (args['dry-run']) {
    console.log('\nDry run: would write');
    console.log('  config/church');
    data.slides.forEach((s) => console.log(`  slides/${s.id}`));
    data.events.forEach((e) => console.log(`  events/${e.id}`));
    data.activities.forEach((a) => console.log(`  activities/${a.id}`));
    console.log(`  admins/<uid of ${codeToEmail(args['admin-code'])}>`);
    if (args['family-password']) console.log(`  families/${data.sampleFamily.code}`);
    return;
  }

  const admin = require('firebase-admin');
  admin.initializeApp({
    projectId: args.project,
    storageBucket: args.bucket || `${args.project}.firebasestorage.app`
  });
  const db = admin.firestore();
  const auth = admin.auth();
  const { FieldValue, Timestamp } = admin.firestore;
  const now = FieldValue.serverTimestamp();

  // ---- Church content ----
  const batch = db.batch();
  batch.set(db.doc('config/church'), { ...data.church, updatedAt: now });
  for (const { id, ...s } of data.slides) batch.set(db.doc(`slides/${id}`), s);
  for (const { id, date, ...e } of data.events) {
    batch.set(db.doc(`events/${id}`), { ...e, date: Timestamp.fromDate(date) });
  }
  for (const { id, ...a } of data.activities) batch.set(db.doc(`activities/${id}`), a);
  await batch.commit();
  console.log('✔ Church content written (config, slides, events, activities)');

  // ---- Admin ----
  const adminCode = normalizeCode(args['admin-code']);
  const adminUid = await upsertAuthUser(auth, adminCode, args['admin-password'], args['admin-name']);
  await db.doc(`admins/${adminUid}`).set({
    code: adminCode, name: args['admin-name'], mobile: args['admin-mobile'], createdAt: now
  });
  console.log(`✔ Admin ready: code ${adminCode} (${codeToEmail(adminCode)})`);

  // ---- Sample family (optional, for testing) ----
  if (args['family-password']) {
    const f = data.sampleFamily;
    const uid = await upsertAuthUser(auth, f.code, args['family-password'], f.name);
    await db.doc(`families/${f.code}`).set({
      ...f,
      lastPaid: Timestamp.fromDate(f.lastPaid),
      uid,
      createdAt: now,
      updatedAt: now,
      updatedBy: adminUid
    });
    console.log(`✔ Sample family ${f.code} ready`);
  }

  // ---- Images (optional) ----
  if (args.images) {
    const dir = path.resolve(args.images);
    if (!fs.existsSync(dir)) fail(`Images folder not found: ${dir}`);
    const bucket = admin.storage().bucket();
    const targets = [
      ...data.slides.map((s) => s.imagePath),
      data.church.priest.photoPath,
      'church/exterior.jpg'
    ];
    for (const target of targets) {
      const local = path.join(dir, path.basename(target));
      if (!fs.existsSync(local)) {
        console.warn(`  - skipped ${target} (no ${path.basename(target)} in ${dir})`);
        continue;
      }
      await bucket.upload(local, {
        destination: target,
        metadata: { contentType: 'image/jpeg', cacheControl: 'public, max-age=86400' }
      });
      console.log(`✔ Uploaded ${target}`);
    }
  }

  console.log('\nDone.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
