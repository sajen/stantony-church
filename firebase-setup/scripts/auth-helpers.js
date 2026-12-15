// Shared by the seed script and (copied into) the React Native app.
// Families and admins sign in with a code + mobile + password. Firebase Auth needs
// an email, so each code maps to a synthetic email the user never sees.
// The domain does not need to exist or be owned; it is only an identifier.

const AUTH_DOMAIN = 'family.stantonychurch.app';

function normalizeCode(code) {
  return String(code || '').replace(/\s+/g, '').toUpperCase();
}

function codeToEmail(code) {
  return `${normalizeCode(code).toLowerCase()}@${AUTH_DOMAIN}`;
}

module.exports = { AUTH_DOMAIN, normalizeCode, codeToEmail };
