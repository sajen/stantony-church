// Language, prayer text size and daily-verse notification, saved on the phone.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STRINGS, type Lang, type Strings } from '../i18n';

const KEY = 'stantony-settings-v1';
export const FONT_MIN = 15;
export const FONT_MAX = 30;

type Settings = { lang: Lang; font: number; notif: boolean; news: boolean };
type Ctx = Settings & {
  ready: boolean;
  t: Strings;
  setLang: (l: Lang) => void;
  setFont: (n: number) => void;
  setNotif: (on: boolean) => void;
  setNews: (on: boolean) => void;
};

const SettingsCtx = createContext<Ctx>(null as unknown as Ctx);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>({ lang: 'ta', font: 19, notif: true, news: true });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const v = JSON.parse(raw);
        setS({
          lang: v.lang === 'en' ? 'en' : 'ta',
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
    setLang: (lang) => update({ lang }),
    setFont: (n) => update({ font: Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(n))) }),
    setNotif: (notif) => update({ notif }),
    setNews: (news) => update({ news })
  }), [s, ready]);

  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>;
}

export const useSettings = () => useContext(SettingsCtx);
