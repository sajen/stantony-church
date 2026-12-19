import en, { type Strings } from './en';
import ta from './ta';

export type Lang = 'ta' | 'en';
export type { Strings };

export const STRINGS: Record<Lang, Strings> = { en, ta };

/** Fill {placeholders} in a string: fill('Serving since {year}', { year: 2021 }) */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in values ? String(values[k]) : `{${k}}`));
}

/** '1 member' or '{n} members'. */
export const count = (n: number, one: string, many: string) => (n === 1 ? one : fill(many, { n }));

/** Pick the right language from a Firestore { en, ta } field. Falls back to the other language. */
export type Localized = { en?: string; ta?: string };
export function pick(field: Localized | string | undefined | null, lang: Lang): string {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[lang] || field[lang === 'ta' ? 'en' : 'ta'] || '';
}
