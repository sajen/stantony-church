import type { Lang, Strings } from '../i18n';
import { WEEK, type ChurchConfig, type ScheduleItem } from '../firebase/types';

/** '1998-01-25' → '25 January 1998' (month name in the current language). */
export function fmtYmd(ymd: string, t: Strings): string {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  return `${d} ${t.months[m - 1]} ${y}`;
}

/** '06-13' → '13 June'. */
export function fmtDayMonth(md: string, t: Strings): string {
  const [m, d] = md.split('-').map(Number);
  return m && d ? `${d} ${t.months[m - 1]}` : '';
}

export function fmtDate(date: Date | null, t: Strings): string {
  if (!date) return '';
  return `${date.getDate()} ${t.months[date.getMonth()]} ${date.getFullYear()}`;
}

export function ymdToDate(ymd: string): Date | null {
  if (!ymd) return null;
  const d = new Date(`${ymd}T00:00:00`);
  return isNaN(d.getTime()) ? null : d;
}

export function dateToYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function ageOf(ymd: string): number | null {
  const b = ymdToDate(ymd);
  if (!b) return null;
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--;
  return a;
}

/** '17:30' → '5:30 PM' (en) or 'மாலை 5:30' (ta). */
export function fmtTime(hhmm: string, lang: Lang): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h)) return hhmm;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = String(m || 0).padStart(2, '0');
  if (lang === 'en') return `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
  const part = h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
  return `${part} ${h12}:${mm}`;
}

/** The schedule of weekday `dow` (0 = Sunday): that day's own list, else the 'weekday' list. */
export function scheduleFor(schedule: ChurchConfig['schedule'], dow: number): ScheduleItem[] {
  return schedule?.[WEEK[dow]] ?? schedule?.weekday ?? [];
}

/** Next date that falls on weekday `dow` (0 = Sunday), not counting today. */
export function nextWeekday(from: Date, dow: number): Date {
  const d = new Date(from);
  const diff = (dow - from.getDay() + 7) % 7 || 7;
  d.setDate(from.getDate() + diff);
  return d;
}

/** Subscription counts as paid if within the last 365 days. */
export function isPaidUp(lastPaid: Date | null): boolean {
  return !!lastPaid && (Date.now() - lastPaid.getTime()) / 86400000 <= 365;
}
