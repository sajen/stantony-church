// "Next Mass" on Home: the next service from the weekly schedule or the upcoming events.
// - A schedule item counts once its start time has passed (6:30 Mass → after 6:30 the next one shows).
// - Only Masses and novenas: items whose English title says "Mass" or "Novena" (or that have no English title).
// - An event on the same day within an hour of a usual service replaces that service.
// - Events saved without a time (00:00) are left out: their time is not known.
import { useEffect, useState } from 'react';
import type { Lang, Localized, Strings } from '../i18n';
import { WEEK, type ChurchConfig, type ChurchEvent, type DayKey, type ScheduleItem } from '../firebase/types';
import { scheduleFor } from './dates';

export type NextService = { at: Date; title: Localized; detail?: Localized; special: boolean };

const CLASH_MS = 60 * 60 * 1000;
const isService = (x: ScheduleItem) => !(x.title.en || '').trim() || /mass|novena/i.test(x.title.en || '');
const hasTime = (d: Date) => d.getHours() !== 0 || d.getMinutes() !== 0;
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export function nextService(schedule: ChurchConfig['schedule'], events: ChurchEvent[], now: Date): NextService | null {
  const special = events.filter((e) => e.active && hasTime(e.date) && e.date > now);
  const found: NextService[] = special.map((e) => ({ at: e.date, title: e.title, detail: e.detail, special: true }));
  for (let d = 0; d < 8; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    for (const x of scheduleFor(schedule, day.getDay())) {
      const [h, m] = (x.time || '').split(':').map(Number);
      if (!isService(x) || Number.isNaN(h)) continue;
      const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m || 0);
      if (at <= now) continue;
      if (special.some((e) => sameDay(e.date, at) && Math.abs(e.date.getTime() - at.getTime()) < CLASH_MS)) continue;
      found.push({ at, title: x.title, special: false });
    }
  }
  found.sort((a, b) => a.at.getTime() - b.at.getTime() || Number(b.special) - Number(a.special));
  return found[0] || null;
}

/** The current time, updated every 30 seconds, so cards move on when a service starts. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Rows for Home's "Mass Timings", built from the schedule: Sunday, Weekdays, then each day with its own list. */
export function timingRows(schedule: ChurchConfig['schedule'], t: Strings, lang: Lang): { label: string; times: string }[] {
  if (!schedule) return [];
  const keys: DayKey[] = ['sun', 'weekday', ...WEEK.slice(1).filter((d) => d in schedule)];
  return keys.flatMap((k) => {
    const items = (schedule[k] || []).filter((x) => x.time && isService(x)).sort((a, b) => a.time.localeCompare(b.time));
    if (!items.length) return [];
    return [{ label: k === 'weekday' ? t.weekdays : t.days[WEEK.indexOf(k)], times: fmtTimes(items, t, lang) }];
  });
}

// "காலை 6:30 · 8:00 · மாலை 6:30" / "6:30 · 8:00 AM · 6:30 PM": the part of the day is written once per run.
function fmtTimes(items: ScheduleItem[], t: Strings, lang: Lang): string {
  const tok = items.map((x) => {
    const [h, m] = x.time.split(':').map(Number);
    const part = lang === 'en' ? (h < 12 ? 'AM' : 'PM') : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
    return { core: `${h % 12 === 0 ? 12 : h % 12}:${String(m || 0).padStart(2, '0')}`, part, novena: /novena/i.test(x.title.en || '') };
  });
  return tok.map((x, i) => {
    const prev = tok[i - 1], next = tok[i + 1];
    const extra = x.novena ? ` ${t.quick.novena}` : '';
    if (lang === 'en') return `${x.core}${!next || next.part !== x.part || x.novena ? ` ${x.part}` : ''}${extra}`;
    return `${!prev || prev.part !== x.part || prev.novena ? `${x.part} ` : ''}${x.core}${extra}`;
  }).join(' · ');
}
