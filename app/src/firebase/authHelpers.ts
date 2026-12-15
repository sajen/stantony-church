// Families and admins sign in with code + mobile + password. Firebase Auth needs an email,
// so each code maps to a hidden email. MUST match firebase-setup/scripts/auth-helpers.js.

export const AUTH_DOMAIN = 'family.stantonychurch.app';

export function normalizeCode(code: string): string {
  return String(code || '').replace(/\s+/g, '').toUpperCase();
}

export function codeToEmail(code: string): string {
  return `${normalizeCode(code).toLowerCase()}@${AUTH_DOMAIN}`;
}

export function emailToCode(email: string | null | undefined): string {
  if (!email || !email.endsWith(`@${AUTH_DOMAIN}`)) return '';
  return email.slice(0, -(AUTH_DOMAIN.length + 1)).toUpperCase();
}

export function digitsOnly(s: string): string {
  return String(s || '').replace(/\D/g, '');
}

/** Compare mobiles by their last 10 digits, so "+91 98765 43210" matches "9876543210". */
export function sameMobile(a: string, b: string): boolean {
  const x = digitsOnly(a).slice(-10);
  const y = digitsOnly(b).slice(-10);
  return x.length === 10 && x === y;
}
