// Security rules and the password-reset function, against the local emulators:
//   npm run test:rules
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp, setLogLevel } from 'firebase/firestore';
import { ref, uploadBytes, getBytes, deleteObject } from 'firebase/storage';

process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
const admin = createRequire(import.meta.url)('firebase-admin');
const projectId = 'demo-stantony';
const AUTH = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo`;
const RESET = `http://127.0.0.1:5001/${projectId}/asia-south1/resetFamilyPassword`;
const jpeg = { contentType: 'image/jpeg' };
const bytes = new Uint8Array([0xff, 0xd8, 0xff]);

let env, as;
const signIn = async (email, password) =>
  (await fetch(AUTH, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) })).json();
const reset = async (idToken, data) => {
  const r = await fetch(RESET, { method: 'POST', headers: { 'content-type': 'application/json', ...(idToken && { authorization: `Bearer ${idToken}` }) }, body: JSON.stringify({ data }) });
  return (await r.json()).error?.status ?? 'OK';
};
const mail = (c) => `${c.toLowerCase()}@family.stantonychurch.app`;

before(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId,
    firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') },
    storage: { rules: fs.readFileSync('storage.rules', 'utf8') }
  });
  admin.initializeApp({ projectId });
  for (const [uid, code] of [['boss', 'ADMIN'], ['famA', 'SAC-A'], ['famB', 'SAC-B']]) {
    await admin.auth().createUser({ uid, email: mail(code), password: 'old-pass-1' });
  }
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    await setDoc(doc(db, 'admins/boss'), { name: 'Office', mobile: '9000000001' });
    for (const [code, uid] of [['SAC-A', 'famA'], ['SAC-B', 'famB']]) {
      await setDoc(doc(db, `families/${code}`), { code, uid, name: code, mobile: '9876543210', members: [] });
    }
  });
  as = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext());
});
after(async () => { await env?.cleanup(); await Promise.all(admin.apps.map((a) => a.delete())); });

test('a family manages only its own sessions', async () => {
  const at = { device: 'phone-1', at: serverTimestamp() };
  const own = doc(as('famA').firestore(), 'families/SAC-A/sessions/9876543210');
  await assertSucceeds(setDoc(own, at));
  await assertSucceeds(getDoc(own));
  await assertSucceeds(deleteDoc(own));
  await assertFails(setDoc(own, { ...at, extra: 1 }));
  await assertFails(setDoc(doc(as('famA').firestore(), 'families/SAC-A/sessions/abc'), at));
  await assertFails(getDoc(doc(as('famB').firestore(), 'families/SAC-A/sessions/9876543210')));
  await assertFails(setDoc(doc(as('famB').firestore(), 'families/SAC-A/sessions/9876543210'), at));
  await assertFails(getDoc(doc(as(null).firestore(), 'families/SAC-A/sessions/9876543210')));
});

test('a family cannot edit its record', async () => {
  await assertFails(setDoc(doc(as('famA').firestore(), 'families/SAC-A'), { name: 'x' }, { merge: true }));
});

test('photos: admin writes, only the own family and admins read', async () => {
  for (const p of ['families/SAC-A/family.jpg', 'families/SAC-A/members/m0.jpg']) {
    await assertSucceeds(uploadBytes(ref(as('boss').storage(), p), bytes, jpeg));
    await assertFails(uploadBytes(ref(as('boss').storage(), p), bytes, { contentType: 'text/html' }));
    await assertFails(uploadBytes(ref(as('boss').storage(), p), new Uint8Array(2 * 1024 * 1024), jpeg));
    await assertFails(uploadBytes(ref(as('famA').storage(), p), bytes, jpeg));
    await assertSucceeds(getBytes(ref(as('famA').storage(), p)));
    await assertSucceeds(getBytes(ref(as('boss').storage(), p)));
    await assertFails(getBytes(ref(as('famB').storage(), p)));
    await assertFails(getBytes(ref(as(null).storage(), p)));
    await assertFails(deleteObject(ref(as('famA').storage(), p)));
    await assertSucceeds(deleteObject(ref(as('boss').storage(), p)));
  }
});

test('password reset: admins only, changes the login and ends sessions', async () => {
  const boss = (await signIn(mail('ADMIN'), 'old-pass-1')).idToken;
  const famA = (await signIn(mail('SAC-A'), 'old-pass-1')).idToken;
  const good = { code: 'SAC-A', password: 'new-pass-1' };
  assert.equal(await reset(null, good), 'UNAUTHENTICATED');
  assert.equal(await reset(famA, good), 'PERMISSION_DENIED');
  assert.equal(await reset(boss, { ...good, password: 'short' }), 'INVALID_ARGUMENT');
  assert.equal(await reset(boss, { ...good, code: '../admins' }), 'INVALID_ARGUMENT');
  assert.equal(await reset(boss, { ...good, code: 'SAC-NONE' }), 'NOT_FOUND');

  const session = doc(as('famA').firestore(), 'families/SAC-A/sessions/9876543210');
  await setDoc(session, { device: 'phone-1', at: serverTimestamp() });
  assert.equal(await reset(boss, good), 'OK');
  assert.equal((await getDoc(session)).exists(), false);
  assert.ok((await signIn(mail('SAC-A'), 'old-pass-1')).error);
  assert.ok((await signIn(mail('SAC-A'), 'new-pass-1')).idToken);
  assert.ok((await signIn(mail('SAC-B'), 'old-pass-1')).idToken);
  await env.withSecurityRulesDisabled(async (c) => {
    const d = (await getDoc(doc(c.firestore(), 'families/SAC-A'))).data();
    assert.equal(JSON.stringify(d).includes('new-pass-1'), false);
  });
});
