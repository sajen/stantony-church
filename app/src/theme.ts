import type { TextStyle } from 'react-native';
import type { Lang } from './i18n';
import { C } from './palette';

// Colours are defined in palette.ts; screens import C from here with the fonts.
export { C };

// Fonts are loaded in App.tsx. Tamil text uses Noto Sans/Serif Tamil; English uses Noto Sans/Serif.
type Weight = 400 | 600 | 700 | 800;
const SANS: Record<Lang, Record<Weight, string>> = {
  ta: { 400: 'NotoSansTamil_400Regular', 600: 'NotoSansTamil_600SemiBold', 700: 'NotoSansTamil_700Bold', 800: 'NotoSansTamil_800ExtraBold' },
  en: { 400: 'NotoSans_400Regular', 600: 'NotoSans_600SemiBold', 700: 'NotoSans_700Bold', 800: 'NotoSans_800ExtraBold' }
};
const SERIF: Record<Lang, Record<600 | 700, string>> = {
  ta: { 600: 'NotoSerifTamil_600SemiBold', 700: 'NotoSerifTamil_700Bold' },
  en: { 600: 'NotoSerif_600SemiBold', 700: 'NotoSerif_700Bold' }
};

export function sans(lang: Lang, weight: Weight = 400): TextStyle {
  return { fontFamily: SANS[lang][weight] };
}
export function serif(lang: Lang, weight: 600 | 700 = 700): TextStyle {
  return { fontFamily: SERIF[lang][weight] };
}
/** Latin-only text (codes, numbers, account details) always uses Noto Sans. */
export function latin(weight: Weight = 700): TextStyle {
  return { fontFamily: SANS.en[weight] };
}

export const cardBorder = { borderWidth: 1, borderColor: C.border } as const;
