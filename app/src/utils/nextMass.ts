// "Next Mass" on Home: the next service from the weekly schedule or the upcoming events.
// - A schedule item counts once its start time has passed (6:30 Mass → after 6:30 the next one shows).
// - Only Masses and novenas: items whose English title says "Mass" or "Novena" (or that have no English title).
// - An event on the same day within an hour of a usual service replaces that service.
// - Events saved without a time (00:00) are left out: their time is not known.
import { useEffect, useState } from 'react';
import type { Localized } from '../i18n';
import type { ChurchConfig, ChurchEvent, ScheduleItem } from '../firebase/types';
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
