import type { Localized } from '../i18n';

// Shapes of the Firestore documents (see firebase-setup/scripts/seed-data.js).

export type ScheduleItem = { time: string; title: Localized }; // time: 'HH:mm' 24-hour
// A day of the week ('sun' … 'sat'), or 'weekday' for every day that has no list of its own.
export type WeekDay = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
export type DayKey = WeekDay | 'weekday';
export const WEEK: WeekDay[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']; // index = Date.getDay()

export type ChurchConfig = {
  priest?: { name?: Localized; since?: number; photoPath?: string };
  contact?: { phone?: string; email?: string; address?: Localized; hours?: Localized; lat?: number; lng?: number };
  donation?: { accountName?: string; accountNo?: string; ifsc?: string; bankBranch?: string; upiId?: string };
  massSummary?: { label: Localized; times: Localized }[];
  schedule?: Partial<Record<DayKey, ScheduleItem[]>>;
  novena?: { day: number; time: string };
};

export type Slide = { id: string; title: Localized; subtitle: Localized; imagePath?: string; order: number; active: boolean };
export type ChurchEvent = { id: string; title: Localized; detail: Localized; date: Date; active: boolean; imagePath?: string };
export type Activity = { id: string; title: Localized; detail: Localized; order: number };

export type Gender = 'M' | 'F';
export type Marital = 'S' | 'M' | 'W';

export type Member = {
  id: string;       // permanent key; also the photo's file name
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
  feast: string;     // patron saint's day, 'MM-DD' or ''
  activities: string[]; // IDs from the activities collection
  photoPath: string; // private Storage path or ''
  photoAt: number;   // when the photo was set; changes with every new photo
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
  photoPath: string;
  photoAt: number;
};

export const newMemberId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const emptyMember = (o: Partial<Member> = {}): Member => ({
  id: newMemberId(), name: '', head: false, relation: '', gender: 'M', dob: '', baptism: '', communion: '',
  confirmation: '', marital: 'S', marriage: '', education: '', profession: '', mobile: '', blood: '', feast: '', activities: [], photoPath: '', photoAt: 0,
  ...o
});
