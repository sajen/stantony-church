// Security rules and the password-reset function, against the local emulators:
//   npm run test:rules
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, query, where, getDocs, doc, getDoc, setDoc, deleteDoc, serverTimestamp, setLogLevel } from 'firebase/firestore';
import { ref, uploadBytes, getBytes, deleteObject } from 'firebase/storage';

process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';
const admin = createRequire(import.meta.url)('firebase-admin');
const projectId = 'demo-stantony';
const AUTH = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo`;
const FN = `http://127.0.0.1:5001/${projectId}/asia-south1`;
const jpeg = { contentType: 'image/jpeg' };
const bytes = new Uint8Array([0xff, 0xd8, 0xff]);

let env, as;
const signIn = async (email, password) =>
  (await fetch(AUTH, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) })).json();
const call = async (name, idToken, data) => {
  const r = await fetch(`${FN}/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(idToken && { authorization: `Bearer ${idToken}` }) }, body: JSON.stringify({ data }) });
  return r.json();
};
const reset = async (idToken, data) => (await call('resetFamilyPassword', idToken, data)).error?.status ?? 'OK';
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

test('import: admins only, creates logins, never overwrites a family', async () => {
  const boss = (await signIn(mail('ADMIN'), 'old-pass-1')).idToken;
  const famB = (await signIn(mail('SAC-B'), 'old-pass-1')).idToken;
  const fam = (code, o = {}) => ({ code, name: 'New', mobile: '9000000002', password: 'start-123', anbiyam: 'St. Mary', lastPaid: '2026-01-05', members: [{ name: 'One', head: true, gender: 'F', dob: '1990-02-03', activities: ['a1'], evil: 'x' }], ...o });
  assert.equal((await call('importFamilies', famB, { families: [fam('SAC-X')] })).error.status, 'PERMISSION_DENIED');
  assert.equal((await call('importFamilies', boss, { families: Array(21).fill(fam('SAC-X')) })).error.status, 'INVALID_ARGUMENT');
  const { result } = await call('importFamilies', boss, { families: [fam('SAC-NEW'), fam('SAC-B'), fam('ADMIN'), fam('SAC-BAD', { mobile: '12' }), null] });
  assert.deepEqual(result.results.map((r) => r.status), ['created', 'exists', 'loginExists', 'invalid', 'invalid']);
  assert.ok((await signIn(mail('SAC-NEW'), 'start-123')).idToken);
  await env.withSecurityRulesDisabled(async (c) => {
    const d = (await getDoc(doc(c.firestore(), 'families/SAC-NEW'))).data();
    assert.equal(d.members[0].gender, 'F');
    assert.equal('evil' in d.members[0] || 'password' in d, false);
    assert.equal((await getDoc(doc(c.firestore(), 'families/SAC-B'))).data().name, 'SAC-B');
    assert.deepEqual((await getDoc(doc(c.firestore(), 'config/anbiyams'))).data().names, ['St. Mary']);
  });
});

test('requests: a family manages only its own, the office answers', async () => {
  const r = { type: 'mass', code: 'SAC-A', uid: 'famA', name: 'A', mobile: '9876543210', text: 'For mother', date: '2026-12-30', time: '18:30', status: 'new', reply: '', createdAt: serverTimestamp() };
  const at = (uid, id = 'r1') => doc(as(uid).firestore(), `requests/${id}`);
  await assertSucceeds(setDoc(at('famA'), r));
  await assertFails(setDoc(at('famB', 'r2'), r));
  await assertFails(setDoc(at('famB', 'r2'), { ...r, uid: 'famB' }));
  await assertFails(setDoc(at('famA', 'r2'), { ...r, status: 'accepted' }));
  await assertFails(getDoc(at('famB')));
  await assertSucceeds(getDoc(at('famA')));
  await assertFails(setDoc(at('famA'), { status: 'accepted' }, { merge: true }));
  await assertFails(setDoc(at('boss'), { text: 'changed' }, { merge: true }));
  await assertSucceeds(setDoc(at('boss'), { status: 'accepted', reply: 'Yes' }, { merge: true }));
  await assertFails(deleteDoc(at('famA')));
  await assertSucceeds(getDocs(collection(as('boss').firestore(), 'requests')));
  await assertFails(getDocs(collection(as('famA').firestore(), 'requests')));
  await assertSucceeds(getDocs(query(collection(as('famA').firestore(), 'requests'), where('uid', '==', 'famA'))));
});

test('payments, announcements and the family list', async () => {
  const pay = { amount: 500, paidOn: new Date(), at: serverTimestamp() };
  await assertSucceeds(setDoc(doc(as('boss').firestore(), 'families/SAC-A/payments/p1'), pay));
  await assertFails(setDoc(doc(as('boss').firestore(), 'families/SAC-A/payments/p2'), { ...pay, amount: -1 }));
  await assertFails(setDoc(doc(as('famA').firestore(), 'families/SAC-A/payments/p3'), pay));
  await assertSucceeds(getDocs(collection(as('famA').firestore(), 'families/SAC-A/payments')));
  await assertFails(getDocs(collection(as('famB').firestore(), 'families/SAC-A/payments')));

  const news = { title: { en: 'Hi' }, body: { en: 'All' }, at: serverTimestamp() };
  await assertFails(setDoc(doc(as('famA').firestore(), 'announcements/n1'), news));
  await assertSucceeds(getDocs(collection(as(null).firestore(), 'announcements')));

  await assertSucceeds(getDocs(collection(as('boss').firestore(), 'families')));
  await assertFails(getDocs(collection(as('famA').firestore(), 'families')));
});
