// Verse of the Day list, bundled so the 6:00 AM notification works offline.
// The verse rotates by day of the year. Add more verses here any time.

import type { Lang } from '../i18n';

export type Verse = Record<Lang, [text: string, reference: string]>;

export const VERSES: Verse[] = [
  { en: ['The Lord is my shepherd; I shall not want.', 'Psalm 23:1'], ta: ['ஆண்டவரே என் ஆயர்; எனக்கேதும் குறையில்லை.', 'திருப்பாடல்கள் 23:1'] },
  { en: ['Come to me, all you who labour and are burdened, and I will give you rest.', 'Matthew 11:28'], ta: ['பெருஞ்சுமை சுமந்து சோர்ந்திருப்பவர்களே, நீங்கள் எல்லாரும் என்னிடம் வாருங்கள். நான் உங்களுக்கு இளைப்பாறுதல் தருவேன்.', 'மத்தேயு 11:28'] },
  { en: ['I can do all things through him who strengthens me.', 'Philippians 4:13'], ta: ['எனக்கு வலுவூட்டுகிறவரின் துணையால் எதையும் செய்ய எனக்கு ஆற்றல் உண்டு.', 'பிலிப்பியர் 4:13'] },
  { en: ['Do not fear, for I am with you.', 'Isaiah 41:10'], ta: ['அஞ்சாதே, ஏனெனில் நான் உன்னோடு இருக்கிறேன்.', 'எசாயா 41:10'] },
  { en: ['Be still, and know that I am God.', 'Psalm 46:10'], ta: ['அமைதியாயிருங்கள்; நானே கடவுள் என்று அறிந்துகொள்ளுங்கள்.', 'திருப்பாடல்கள் 46:10'] },
  { en: ['For nothing will be impossible with God.', 'Luke 1:37'], ta: ['கடவுளால் இயலாதது ஒன்றுமில்லை.', 'லூக்கா 1:37'] },
  { en: ['Trust in the Lord with all your heart.', 'Proverbs 3:5'], ta: ['உன் முழு உள்ளத்தோடு ஆண்டவரில் நம்பிக்கை வை.', 'நீதிமொழிகள் 3:5'] }
];

export function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86400000);
}

export function verseFor(date: Date, lang: Lang): { text: string; ref: string } {
  const [text, ref] = VERSES[dayOfYear(date) % VERSES.length][lang];
  return { text, ref };
}
