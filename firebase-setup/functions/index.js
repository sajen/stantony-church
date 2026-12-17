// The only server code in the project: lets a parish admin reset a family's password.
// Passwords are never stored or logged; Firebase Auth keeps its own salted hash.

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions, logger } = require('firebase-functions/v2');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
// The region must match FUNCTIONS_REGION in app/src/firebase/families.ts.
setGlobalOptions({ region: 'asia-south1', maxInstances: 2 });

const AUTH_DOMAIN = 'family.stantonychurch.app'; // same as scripts/auth-helpers.js

exports.resetFamilyPassword = onCall(async (request) => {
  const callerUid = request.auth && request.auth.uid;
  if (!callerUid) throw new HttpsError('unauthenticated', 'Sign in first.');

  const db = getFirestore();
  const caller = await db.doc(`admins/${callerUid}`).get();
  if (!caller.exists) throw new HttpsError('permission-denied', 'Admins only.');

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
