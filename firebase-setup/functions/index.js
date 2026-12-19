// All the server code in the project: family password reset, Excel import and announcements.
// Passwords are never stored or logged; Firebase Auth keeps its own salted hash.

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { setGlobalOptions, logger } = require('firebase-functions/v2');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getMessaging } = require('firebase-admin/messaging');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');

initializeApp();
// The region must match FUNCTIONS_REGION in app/src/firebase/functions.ts.
setGlobalOptions({ region: 'asia-south1', maxInstances: 2 });

const AUTH_DOMAIN = 'family.stantonychurch.app'; // same as scripts/auth-helpers.js

async function requireAdmin(request, db) {
  const uid = request.auth && request.auth.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  if (!(await db.doc(`admins/${uid}`).get()).exists) throw new HttpsError('permission-denied', 'Admins only.');
  return uid;
}

exports.resetFamilyPassword = onCall(async (request) => {
  const db = getFirestore();
  const callerUid = await requireAdmin(request, db);

  const { code, password } = request.data || {};
  if (typeof code !== 'string' || !/^[A-Z0-9._-]{1,40}$/.test(code)) {
    throw new HttpsError('invalid-argument', 'Invalid family code.');
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 64) {
    throw new HttpsError('invalid-argument', 'The password must be 8 to 64 characters.');
  }

  const familyRef = db.doc(`families/${code}`);
  const family = await familyRef.get();
  if (!family.exists) throw new HttpsError('not-found', 'Family not found.');

  // Only ever touch the login that really belongs to this family, never an admin's.
  const uid = family.get('uid');
  const user = uid ? await getAuth().getUser(uid).catch(() => null) : null;
  if (!user || user.email !== `${code.toLowerCase()}@${AUTH_DOMAIN}`) {
    throw new HttpsError('failed-precondition', 'This family has no matching login.');
  }
  if ((await db.doc(`admins/${uid}`).get()).exists) {
    throw new HttpsError('permission-denied', 'Admin passwords cannot be reset here.');
  }

  await getAuth().updateUser(uid, { password });
  await getAuth().revokeRefreshTokens(uid);

  // Every signed-in phone watches its own session document and signs out when it disappears.
  await db.recursiveDelete(familyRef.collection('sessions'));
  await familyRef.update({ passwordResetAt: FieldValue.serverTimestamp(), passwordResetBy: callerUid });

  logger.info('Family password reset', { code, by: callerUid });
  return { ok: true };
});

// ---------------------------------------------------------------------------
// Excel import: creates families and their logins. Done here rather than on the phone
// because Firebase limits how many logins one phone may create in an hour.

const IMPORT_MAX = 20;       // families per call; the app sends several calls
const CODE = /^[A-Z0-9._-]{1,40}$/;
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const date = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
const mobile = (v) => (typeof v === 'string' && /^\d{10}$/.test(v) ? v : '');
const oneOf = (v, list) => (list.includes(v) ? v : list[0]);

function cleanMember(m, i) {
  const marital = oneOf(m.marital, ['S', 'M', 'W']);
  return {
    id: `x${i}${Math.random().toString(36).slice(2, 10)}`,
    name: str(m.name), head: m.head === true, relation: m.head === true ? '' : str(m.relation),
    gender: oneOf(m.gender, ['M', 'F']), dob: date(m.dob), baptism: date(m.baptism),
    communion: date(m.communion), confirmation: date(m.confirmation), marital,
    marriage: marital === 'S' ? '' : date(m.marriage), education: str(m.education),
    profession: str(m.profession), mobile: mobile(m.mobile), blood: str(m.blood, 4),
    feast: typeof m.feast === 'string' && /^\d{2}-\d{2}$/.test(m.feast) ? m.feast : '',
    activities: Array.isArray(m.activities) ? m.activities.filter((a) => typeof a === 'string').slice(0, 30) : [],
    photoPath: '', photoAt: 0
  };
}

async function importOne(db, f, adminUid) {
  const code = str(f && f.code, 40).toUpperCase();
  const result = (status) => ({ code, status });
  if (!CODE.test(code) || !str(f.name) || !mobile(f.mobile)) return result('invalid');
  if (!Array.isArray(f.members) || !f.members.length || f.members.length > 25 || f.members.some((m) => !m || !str(m.name))) return result('invalid');
  if (typeof f.password !== 'string' || f.password.length < 8 || f.password.length > 64) return result('invalid');

  const ref = db.doc(`families/${code}`);
  if ((await ref.get()).exists) return result('exists');   // never overwrite a saved family

  let user;
  try {
    user = await getAuth().createUser({ email: `${code.toLowerCase()}@${AUTH_DOMAIN}`, password: f.password });
  } catch (e) {
    if (e.code === 'auth/email-already-exists') return result('loginExists');
    logger.error('Import: login not created', { code, error: e.code });
    return result('failed');
  }
  try {
    await ref.create({
      code, uid: user.uid, name: str(f.name), mobile: f.mobile, anbiyam: str(f.anbiyam), address: str(f.address, 400),
      amount: Number.isFinite(f.amount) ? f.amount : null,
      lastPaid: date(f.lastPaid) ? Timestamp.fromDate(new Date(`${f.lastPaid}T00:00:00+05:30`)) : null,
      members: f.members.map(cleanMember), photoPath: '', photoAt: 0,
      createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid
    });
    return result('created');
  } catch (e) {
    // Don't leave a login without a record.
    await getAuth().deleteUser(user.uid).catch(() => {});
    logger.error('Import: record not saved', { code, error: e.code });
    return result('failed');
  }
}

exports.importFamilies = onCall({ timeoutSeconds: 120 }, async (request) => {
  const db = getFirestore();
  const adminUid = await requireAdmin(request, db);
  const families = request.data && request.data.families;
  if (!Array.isArray(families) || !families.length || families.length > IMPORT_MAX) {
    throw new HttpsError('invalid-argument', `Send 1 to ${IMPORT_MAX} families.`);
  }
  const results = [];
  for (const f of families) results.push(await importOne(db, f, adminUid));

  const made = new Set(results.filter((r) => r.status === 'created').map((r) => r.code));
  const names = [...new Set(families.filter((f) => made.has(str(f && f.code, 40).toUpperCase())).map((f) => str(f.anbiyam)).filter(Boolean))];
  if (names.length) await db.doc('config/anbiyams').set({ names: FieldValue.arrayUnion(...names) }, { merge: true });
  logger.info('Families imported', { created: made.size, of: families.length, by: adminUid });
  return { results };
});

// ---------------------------------------------------------------------------
// A new announcement is pushed to every phone, in the language the phone uses.

exports.sendAnnouncement = onDocumentCreated('announcements/{id}', async (event) => {
  const a = event.data && event.data.data();
  if (!a) return;
  const text = (field, lang) => (field && (field[lang] || field[lang === 'ta' ? 'en' : 'ta'])) || '';
  const messages = ['ta', 'en'].map((lang) => ({
    topic: `news_${lang}`,
    notification: { title: text(a.title, lang), body: text(a.body, lang) },
    data: { kind: 'announcement' },
    android: { priority: 'high', notification: { channelId: 'announcements' } },
    apns: { payload: { aps: { sound: 'default' } } }
  }));
  const res = await getMessaging().sendEach(messages);
  if (res.failureCount) logger.error('Announcement push failed', { id: event.params.id, failed: res.failureCount });
});
