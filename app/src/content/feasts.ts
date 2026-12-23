// Church feasts that send a greeting to signed-in members. Add or remove lines any time.
import type { Lang } from '../i18n';

export type Feast = { id: string; on: (year: number) => Date; title: Record<Lang, string>; text: Record<Lang, string> };

const fixed = (month: number, day: number) => (year: number) => new Date(year, month - 1, day);

/** Easter Sunday (Gregorian calendar, anonymous algorithm). */
export function easter(y: number): Date {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}

export const FEASTS: Feast[] = [
  { id: 'newyear', on: fixed(1, 1), title: { en: 'Happy New Year', ta: 'புத்தாண்டு வாழ்த்துகள்' }, text: { en: 'Solemnity of Mary, Mother of God. May the Lord bless you and keep you all year.', ta: 'மரியா இறைவனின் தாய் பெருவிழா. ஆண்டு முழுவதும் ஆண்டவர் உங்களுக்கு ஆசி வழங்கிக் காப்பாராக.' } },
  { id: 'joseph', on: fixed(3, 19), title: { en: 'Feast of St. Joseph', ta: 'புனித யோசேப்பு பெருவிழா' }, text: { en: 'May St. Joseph watch over your family.', ta: 'புனித யோசேப்பு உங்கள் குடும்பத்தைக் காப்பாராக.' } },
  { id: 'easter', on: easter, title: { en: 'Happy Easter', ta: 'உயிர்ப்புப் பெருவிழா வாழ்த்துகள்' }, text: { en: 'Christ is risen! May His joy fill your home.', ta: 'கிறிஸ்து உயிர்த்தெழுந்தார்! அவரது மகிழ்ச்சி உங்கள் இல்லத்தை நிரப்பட்டும்.' } },
  { id: 'antony', on: fixed(6, 13), title: { en: 'Feast of St. Antony', ta: 'புனித அந்தோணியார் திருவிழா' }, text: { en: 'Happy feast of our patron! St. Antony, pray for us.', ta: 'நம் பாதுகாவலரின் திருவிழா வாழ்த்துகள்! புனித அந்தோணியாரே, எங்களுக்காக வேண்டிக்கொள்ளும்.' } },
  { id: 'thomas', on: fixed(7, 3), title: { en: 'Feast of St. Thomas', ta: 'புனித தோமையார் பெருவிழா' }, text: { en: 'Happy feast of the Apostle of India.', ta: 'இந்தியாவின் திருத்தூதர் பெருவிழா வாழ்த்துகள்.' } },
  { id: 'assumption', on: fixed(8, 15), title: { en: 'Assumption of Our Lady', ta: 'மரியாவின் விண்ணேற்புப் பெருவிழா' }, text: { en: 'Happy feast! May Our Lady pray for your family.', ta: 'பெருவிழா வாழ்த்துகள்! அன்னை மரியா உங்கள் குடும்பத்துக்காக வேண்டுவாராக.' } },
  { id: 'marybirth', on: fixed(9, 8), title: { en: 'Birthday of Our Lady', ta: 'அன்னை மரியாவின் பிறப்பு விழா' }, text: { en: 'Happy feast of our Mother Mary.', ta: 'அன்னை மரியாவின் பிறப்பு விழா வாழ்த்துகள்.' } },
  { id: 'allsaints', on: fixed(11, 1), title: { en: 'All Saints', ta: 'புனிதர் அனைவர் பெருவிழா' }, text: { en: 'May all the saints pray for you and your family.', ta: 'புனிதர்கள் அனைவரும் உங்களுக்காகவும் உங்கள் குடும்பத்துக்காகவும் வேண்டுவார்களாக.' } },
  { id: 'immaculate', on: fixed(12, 8), title: { en: 'Immaculate Conception', ta: 'மரியாவின் அமல உற்பவப் பெருவிழா' }, text: { en: 'Happy feast of Our Lady.', ta: 'அன்னை மரியாவின் பெருவிழா வாழ்த்துகள்.' } },
  { id: 'christmas', on: fixed(12, 25), title: { en: 'Merry Christmas', ta: 'கிறிஸ்து பிறப்பு வாழ்த்துகள்' }, text: { en: 'May the Child Jesus bring peace and joy to your home.', ta: 'குழந்தை இயேசு உங்கள் இல்லத்துக்கு அமைதியும் மகிழ்ச்சியும் தருவாராக.' } }
];
