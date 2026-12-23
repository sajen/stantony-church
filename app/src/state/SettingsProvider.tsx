// Language, prayer language, prayer text size and notifications, saved on the phone.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STRINGS, type Lang, type Strings } from '../i18n';

const KEY = 'stantony-settings-v1';
export const FONT_MIN = 15;
export const FONT_MAX = 30;

/** 'app' = prayers follow the app language. */
export type PrayerLang = 'app' | Lang;
type Settings = { lang: Lang; prayerLang: PrayerLang; font: number; notif: boolean; news: boolean };
type Ctx = Settings & {
  ready: boolean;
  t: Strings;
  /** Language prayers open in: the prayer language, or the app language. */
  plang: Lang;
  setLang: (l: Lang) => void;
  setPrayerLang: (l: PrayerLang) => void;
  setFont: (n: number) => void;
  setNotif: (on: boolean) => void;
  setNews: (on: boolean) => void;
};

const SettingsCtx = createContext<Ctx>(null as unknown as Ctx);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>({ lang: 'ta', prayerLang: 'app', font: 19, notif: true, news: true });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const v = JSON.parse(raw);
        setS({
          lang: v.lang === 'en' ? 'en' : 'ta',
          prayerLang: v.prayerLang === 'en' || v.prayerLang === 'ta' ? v.prayerLang : 'app',
          font: Math.min(FONT_MAX, Math.max(FONT_MIN, Number(v.font) || 19)),
          notif: v.notif !== false,
          news: v.news !== false
        });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = (patch: Partial<Settings>) =>
    setS((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

  const value = useMemo<Ctx>(() => ({
    ...s,
    ready,
    t: STRINGS[s.lang],
    plang: s.prayerLang === 'app' ? s.lang : s.prayerLang,
    setLang: (lang) => update({ lang }),
    setPrayerLang: (prayerLang) => update({ prayerLang }),
    setFont: (n) => update({ font: Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(n))) }),
    setNotif: (notif) => update({ notif }),
    setNews: (news) => update({ news })
  }), [s, ready]);

  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>;
}

export const useSettings = () => useContext(SettingsCtx);
