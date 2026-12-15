import type { Localized } from '../i18n';

// Shapes of the Firestore documents (see firebase-setup/scripts/seed-data.js).

export type ScheduleItem = { time: string; title: Localized }; // time: 'HH:mm' 24-hour
export type DayKey = 'sun' | 'tue' | 'sat' | 'weekday';

export type ChurchConfig = {
  priest?: { name?: Localized; since?: number; photoPath?: string };
  contact?: { phone?: string; email?: string; address?: Localized; hours?: Localized; lat?: number; lng?: number };
  donation?: { accountName?: string; accountNo?: string; ifsc?: string; bankBranch?: string; upiId?: string };
  massSummary?: { label: Localized; times: Localized }[];
  schedule?: Partial<Record<DayKey, ScheduleItem[]>>;
  novena?: { day: number; time: string };
};

export type Slide = { id: string; title: Localized; subtitle: Localized; imagePath?: string; order: number; active: boolean };
export type ChurchEvent = { id: string; title: Localized; detail: Localized; date: Date; active: boolean };
export type Activity = { id: string; title: Localized; detail: Localized; order: number };

export type Gender = 'M' | 'F';
export type Marital = 'S' | 'M' | 'W';

export type Member = {
  name: string;
  head: boolean;
  relation: string;
  gender: Gender;
  dob: string; // 'YYYY-MM-DD' or ''
  baptism: string;
  communion: string;
  confirmation: string;
  marital: Marital;
  marriage: string;
  education: string;
  profession: string;
  mobile: string;
  blood: string;
};

export type Family = {
  code: string;
  name: string;
  mobile: string;
  anbiyam: string;
  address: string;
  amount: number | null;
  lastPaid: Date | null;
  members: Member[];
  uid: string;
};

export const emptyMember = (o: Partial<Member> = {}): Member => ({
  name: '', head: false, relation: '', gender: 'M', dob: '', baptism: '', communion: '',
  confirmation: '', marital: 'S', marriage: '', education: '', profession: '', mobile: '', blood: '',
  ...o
});
