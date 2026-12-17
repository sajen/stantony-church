// Live church content from Firestore. Uses onSnapshot so the app works offline
// (Firestore cache) and updates as soon as the parish office changes something.
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getFirestore, doc, collection, query, where, orderBy, onSnapshot, Timestamp
} from '@react-native-firebase/firestore';
import type { Activity, ChurchConfig, ChurchEvent, Slide } from './types';
import { toDate } from './fs';

type ChurchData = {
  config: ChurchConfig | null;
  slides: Slide[];
  events: ChurchEvent[];
  activities: Activity[];
  loading: boolean;
  error: string | null;
};

const Ctx = createContext<ChurchData>({ config: null, slides: [], events: [], activities: [], loading: true, error: null });

export function ChurchDataProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<ChurchConfig | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loaded, setLoaded] = useState({ config: false, slides: false, events: false, activities: false });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const db = getFirestore();
    const done = (k: keyof typeof loaded) => setLoaded((l) => (l[k] ? l : { ...l, [k]: true }));
    const onErr = (k: keyof typeof loaded) => (e: Error) => {
      console.warn(`[church-data] ${k}:`, e?.message);
      setError(e?.message || 'error');
      done(k);
    };

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const unsubs = [
      onSnapshot(doc(db, 'config', 'church'), (snap) => {
        setConfig((snap?.data() as ChurchConfig) || null);
        done('config');
      }, onErr('config')),

      onSnapshot(query(collection(db, 'slides'), where('active', '==', true), orderBy('order')), (qs) => {
        setSlides(qs.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Slide, 'id'>) })));
        done('slides');
      }, onErr('slides')),

      onSnapshot(
        query(collection(db, 'events'), where('active', '==', true), where('date', '>=', Timestamp.fromDate(startOfToday)), orderBy('date')),
        (qs) => {
          setEvents(qs.docs.map((d) => {
            const x = d.data();
            return { id: d.id, title: x.title, detail: x.detail, active: !!x.active, imagePath: x.imagePath, date: toDate(x.date) || new Date() };
          }));
          done('events');
        }, onErr('events')),

      onSnapshot(query(collection(db, 'activities'), orderBy('order')), (qs) => {
        setActivities(qs.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Activity, 'id'>) })));
        done('activities');
      }, onErr('activities'))
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const loading = !(loaded.config && loaded.slides && loaded.events && loaded.activities);
  return <Ctx.Provider value={{ config, slides, events, activities, loading, error }}>{children}</Ctx.Provider>;
}

export const useChurchData = () => useContext(Ctx);
