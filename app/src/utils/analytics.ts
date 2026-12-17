// Google Analytics (Firebase). Never send names, mobile numbers, family codes or anything else
// from a family record: the user ID is the random Firebase Auth ID, and screens are sent by
// route name only, without their parameters.
import {
  getAnalytics, logEvent, setUserId, setUserProperty
} from '@react-native-firebase/analytics';

type Params = Record<string, string | number>;
const quiet = (p: Promise<unknown>) => { p.catch((e) => console.warn('[analytics]', (e as Error)?.message)); };

export function track(event: string, params?: Params) {
  quiet(logEvent(getAnalytics(), event as never, params as never) as unknown as Promise<void>);
}

export function trackScreen(name: string) {
  track('screen_view', { screen_name: name, screen_class: name });
}

export function setAnalyticsUser(uid: string | null, role: 'guest' | 'family' | 'admin') {
  quiet(setUserId(getAnalytics(), uid));
  quiet(setUserProperty(getAnalytics(), 'role', role));
}

export function setAnalyticsLanguage(lang: string) {
  quiet(setUserProperty(getAnalytics(), 'app_language', lang));
}
