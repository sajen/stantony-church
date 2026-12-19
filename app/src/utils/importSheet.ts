// The "Families" Excel sheet: one row per member. The family columns are needed only on a
// family's first row; rows below with an empty family code belong to the same family.
import type { Activity, Gender, Marital } from '../firebase/types';
import { readXlsx, serialToYmd, writeXlsx, type Cell } from './xlsx';

export const SHEET = 'Families';
export const MAX_MEMBERS = 25;
const EXAMPLE = 'EXAMPLE-1';

type Key =
  | 'code' | 'family' | 'familyMobile' | 'anbiyam' | 'address' | 'amount' | 'lastPaid' | 'password'
  | 'name' | 'head' | 'relation' | 'gender' | 'dob' | 'baptism' | 'communion' | 'confirmation' | 'marital'
  | 'marriage' | 'education' | 'profession' | 'mobile' | 'blood' | 'feast' | 'activities';

const COLUMNS: { key: Key; title: string; width: number; choices?: string }[] = [
  { key: 'code', title: 'Family code', width: 13 },
  { key: 'family', title: 'Family name', width: 24 },
  { key: 'familyMobile', title: 'Family mobile', width: 14 },
  { key: 'anbiyam', title: 'Anbiyam', width: 22 },
  { key: 'address', title: 'Address', width: 34 },
  { key: 'amount', title: 'Subscription amount', width: 19 },
  { key: 'lastPaid', title: 'Last paid date', width: 15 },
  { key: 'password', title: 'Password', width: 14 },
  { key: 'name', title: 'Member name', width: 24 },
  { key: 'head', title: 'Head of family', width: 14, choices: 'Yes,No' },
  { key: 'relation', title: 'Relationship', width: 14 },
  { key: 'gender', title: 'Gender', width: 10, choices: 'Male,Female' },
  { key: 'dob', title: 'Date of birth', width: 14 },
  { key: 'baptism', title: 'Baptism date', width: 14 },
  { key: 'communion', title: 'First communion date', width: 20 },
  { key: 'confirmation', title: 'Confirmation date', width: 17 },
  { key: 'marital', title: 'Marital status', width: 14, choices: 'Single,Married,Widowed' },
  { key: 'marriage', title: 'Marriage date', width: 14 },
  { key: 'education', title: 'Education', width: 16 },
  { key: 'profession', title: 'Profession', width: 16 },
  { key: 'mobile', title: 'Member mobile', width: 14 },
  { key: 'blood', title: 'Blood group', width: 12 },
  { key: 'feast', title: 'Feast day', width: 11 },
  { key: 'activities', title: 'Activities', width: 40 }
];

export type ImportMember = {
  name: string; head: boolean; relation: string; gender: Gender; dob: string; baptism: string; communion: string;
  confirmation: string; marital: Marital; marriage: string; education: string; profession: string;
  mobile: string; blood: string; feast: string; activities: string[];
};
export type ImportFamily = {
  code: string; name: string; mobile: string; anbiyam: string; address: string; amount: number | null;
  lastPaid: string; password: string; members: ImportMember[];
};
export type ProblemKey =
  | 'noCode' | 'badCode' | 'noFamilyName' | 'badFamilyMobile' | 'badPassword' | 'badAmount' | 'noMemberName' | 'badDate'
  | 'badGender' | 'badMarital' | 'badMobile' | 'badFeast' | 'badActivity' | 'twoHeads' | 'tooMany';
export type Problem = { row: number; code: string; key: ProblemKey; value: string };
export type ParsedImport = { families: ImportFamily[]; problems: Problem[] };
export class SheetError extends Error { constructor(public key: 'notExcel' | 'wrongColumns' | 'empty') { super(key); } }

const squash = (s: string) => s.toLowerCase().replace(/[\s.,\-_/()*'"&:]+/g, '');
const text = (c: Cell) => String(c ?? '').replace(/\s+/g, ' ').trim();

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function validYmd(y: number, m: number, d: number): string | null {
  const x = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > 2100 || x.getUTCMonth() !== m - 1 || x.getUTCDate() !== d) return null;
  return x.toISOString().slice(0, 10);
}
const monthNo = (s: string) => (/^\d+$/.test(s) ? Number(s) : MONTHS.indexOf(s.slice(0, 3).toLowerCase()) + 1);

/** A real Excel date, 'DD/MM/YYYY', 'DD-MMM-YYYY' or 'YYYY-MM-DD'. '' when empty, null when wrong. */
export function parseDate(c: Cell, date1904 = false): string | null {
  if (typeof c === 'number') return serialToYmd(c, date1904) || null;
  const s = text(c);
  if (!s || s === '-') return '';
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:T.*)?$/);
  if (m) return validYmd(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/.\- ](\d{1,2}|[A-Za-z]{3,9})[/.\- ](\d{4})$/);
  return m ? validYmd(+m[3], monthNo(m[2]), +m[1]) : null;
}

/** 'DD/MM' (or any full date) → 'MM-DD'. */
function parseFeast(c: Cell, date1904: boolean): string | null {
  const s = text(c);
  const m = typeof c === 'string' && s.match(/^(\d{1,2})[/.\- ](\d{1,2}|[A-Za-z]{3,9})$/);
  const ymd = m ? validYmd(2024, monthNo(m[2]), +m[1]) : parseDate(c, date1904);
  return ymd ? ymd.slice(5) : ymd;
}

/** 10 digits, without +91 or a leading 0. '' when empty, null when wrong. */
function parseMobile(c: Cell): string | null {
  const d = text(c).replace(/\D/g, '');
  if (!d) return text(c) ? null : '';
  const local = d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d;
  return local.length === 10 ? local : null;
}

const oneOf = <T,>(c: Cell, map: Record<string, T>): T | null | undefined => {
  const s = squash(text(c));
  return s ? map[s] ?? null : undefined;
};
const YES: Record<string, boolean> = { yes: true, y: true, '1': true, true: true, head: true, ஆம்: true, no: false, n: false, '0': false, false: false, இல்லை: false };
const GENDER: Record<string, Gender> = { male: 'M', m: 'M', ஆண்: 'M', female: 'F', f: 'F', பெண்: 'F' };
const MARITAL: Record<string, Marital> = { single: 'S', s: 'S', unmarried: 'S', married: 'M', m: 'M', widowed: 'W', widow: 'W', widower: 'W', w: 'W' };

export function parseFamilies(bytes: Uint8Array, activities: Activity[]): ParsedImport {
  let sheet;
  try { sheet = readXlsx(bytes, SHEET); } catch { throw new SheetError('notExcel'); }
  const { rows, date1904 } = sheet;

  // The title row may have notes above it.
  let col: Partial<Record<Key, number>> = {};
  const at = rows.slice(0, 15).findIndex((r) => {
    col = {};
    r.cells.forEach((c, i) => {
      const k = COLUMNS.find((x) => squash(x.title) === squash(text(c)))?.key;
      if (k && col[k] === undefined) col[k] = i;
    });
    return col.code !== undefined && col.name !== undefined;
  });
  if (at < 0 || col.family === undefined || col.familyMobile === undefined) throw new SheetError('wrongColumns');

  const byTitle = new Map<string, string>();
  for (const a of activities) for (const n of [a.id, a.title.en, a.title.ta]) if (n) byTitle.set(squash(n), a.id);

  const problems: Problem[] = [];
  const found = new Map<string, ImportFamily & { row: number }>();
  let code = '';

  for (const r of rows.slice(at + 1)) {
    const cell = (k: Key): Cell => (col[k] === undefined ? '' : r.cells[col[k]!] ?? '');
    if (COLUMNS.every((c) => !text(cell(c.key)))) continue;
    code = text(cell('code')).replace(/\s+/g, '').toUpperCase() || code;
    const bad = (key: ProblemKey, c: Cell = '') => { problems.push({ row: r.n, code, key, value: text(c) }); };
    if (!code) { bad('noCode'); continue; }
    if (code === EXAMPLE) continue;   // the template's example, not deleted

    let fam = found.get(code);
    if (!fam) {
      if (!/^[A-Z0-9._-]{1,40}$/.test(code)) bad('badCode', code);
      fam = { code, name: '', mobile: '', anbiyam: '', address: '', amount: null, lastPaid: '', password: '', members: [], row: r.n };
      found.set(code, fam);
    }
    const dateOf = (k: Key): string => {
      const d = parseDate(cell(k), date1904);
      if (d === null) bad('badDate', cell(k));
      return d || '';
    };
    const mobileOf = (k: Key, problem: ProblemKey): string => {
      const m = parseMobile(cell(k));
      if (m === null) bad(problem, cell(k));
      return m || '';
    };

    fam.name ||= text(cell('family'));
    fam.mobile ||= mobileOf('familyMobile', 'badFamilyMobile');
    fam.anbiyam ||= text(cell('anbiyam'));
    fam.address ||= text(cell('address'));
    fam.lastPaid ||= dateOf('lastPaid');
    fam.password ||= String(cell('password') ?? '').trim();
    const amount = text(cell('amount')).replace(/[₹,\s]/g, '');
    if (fam.amount === null && amount) {
      if (Number(amount) >= 0) fam.amount = Number(amount); else bad('badAmount', amount);
    }

    const name = text(cell('name'));
    if (!name) { bad('noMemberName'); continue; }
    const gender = oneOf(cell('gender'), GENDER);
    if (!gender) bad('badGender', cell('gender'));
    const marital = oneOf(cell('marital'), MARITAL);
    if (marital === null) bad('badMarital', cell('marital'));
    const marriage = dateOf('marriage');
    const feast = parseFeast(cell('feast'), date1904);
    if (feast === null) bad('badFeast', cell('feast'));
    const acts: string[] = [];
    for (const a of text(cell('activities')).split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)) {
      const id = byTitle.get(squash(a));
      if (!id) bad('badActivity', a); else if (!acts.includes(id)) acts.push(id);
    }
    fam.members.push({
      name, head: oneOf(cell('head'), YES) === true, relation: text(cell('relation')), gender: gender || 'M',
      dob: dateOf('dob'), baptism: dateOf('baptism'), communion: dateOf('communion'), confirmation: dateOf('confirmation'),
      marital: marital || (marriage ? 'M' : 'S'), marriage, education: text(cell('education')), profession: text(cell('profession')),
      mobile: mobileOf('mobile', 'badMobile'), blood: text(cell('blood')).toUpperCase().slice(0, 4), feast: feast || '', activities: acts
    });
  }
  if (!found.size) throw new SheetError('empty');

  for (const f of found.values()) {
    const bad = (key: ProblemKey) => { problems.push({ row: f.row, code: f.code, key, value: '' }); };
    const has = (key: ProblemKey) => problems.some((p) => p.code === f.code && p.key === key);
    if (!f.name) bad('noFamilyName');
    if (!f.mobile && !has('badFamilyMobile')) bad('badFamilyMobile');
    if (f.password && (f.password.length < 8 || f.password.length > 64)) bad('badPassword');
    const heads = f.members.filter((m) => m.head).length;
    if (heads > 1) bad('twoHeads');
    if (!heads && f.members[0]) f.members[0].head = true;
    if (f.members.length > MAX_MEMBERS) bad('tooMany');
    if (!f.members.length && !has('noMemberName')) bad('noMemberName');
  }

  const wrong = new Set(problems.map((p) => p.code));
  return {
    families: [...found.values()].filter((f) => !wrong.has(f.code)).map(({ row, ...f }) => f),
    problems: problems.sort((a, b) => a.row - b.row)
  };
}

/** The blank sheet people fill in, with an example family and the current list of activities. */
export function templateFile(activities: Activity[]): Uint8Array {
  const line = (o: Partial<Record<Key, string>>) => COLUMNS.map((c) => o[c.key] ?? '');
  const acts = activities.map((a) => a.title.en || a.title.ta || a.id);
  return writeXlsx([
    {
      name: SHEET, widths: COLUMNS.map((c) => c.width),
      choices: Object.fromEntries(COLUMNS.flatMap((c, i) => (c.choices ? [[i, c.choices]] : []))),
      rows: [
        COLUMNS.map((c) => c.title),
        line({ code: EXAMPLE, family: 'Example Family', familyMobile: '9000000000', anbiyam: 'St. Joseph Anbiyam', address: '12, Church Street, Chennai', amount: '1200', lastPaid: '05/01/2026', name: 'John Example', head: 'Yes', gender: 'Male', dob: '14/03/1972', marital: 'Married', marriage: '25/01/1998', mobile: '9000000000', blood: 'B+', feast: '24/06', activities: acts.slice(-2).join(', ') }),
        line({ name: 'Mary Example', head: 'No', relation: 'Wife', gender: 'Female', dob: '20/08/1976', marital: 'Married', marriage: '25/01/1998' })
      ]
    },
    {
      name: 'Help', widths: [100],
      rows: [
        ['How to fill the Families sheet'],
        ['Delete the two example rows before you start. Do not change the column titles.'],
        ['Use one row for each member. Fill the family columns (A to H) only on the first row of a family.'],
        ['Rows below with an empty Family code belong to the family above.'],
        ['Must be filled: Family code, Family name, Family mobile, Member name, Gender. Everything else may be empty.'],
        ['Dates: DD/MM/YYYY, for example 14/03/1972. Feast day: DD/MM, for example 13/06.'],
        ['Mobile numbers: 10 digits. A member with a mobile number can log in with it.'],
        ['Password: at least 8 characters. If empty, the default password typed in the app is used.'],
        ['Activities: one or more from the list below, separated by commas.'],
        ['Photos are added later in the app.'],
        [''],
        ['ஒவ்வொரு உறுப்பினருக்கும் ஒரு வரி. குடும்ப விவரங்களை (A முதல் H வரை) முதல் வரியில் மட்டும் நிரப்பவும்.'],
        ['தேதி: நாள்/மாதம்/ஆண்டு (14/03/1972). கைபேசி எண்: 10 இலக்கங்கள்.'],
        [''],
        ['Activities:'],
        ...acts.map((a) => [a])
      ]
    }
  ]);
}
