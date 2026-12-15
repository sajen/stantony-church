// "Listen" button: on-device text-to-speech. Tamil needs a Tamil voice on the phone
// (most Android phones have one via Google TTS; on iPhone, Settings → Accessibility → Spoken Content → Voices).
import { useEffect, useState } from 'react';
import * as Speech from 'expo-speech';
import type { Lang } from '../i18n';

let currentId: string | null = null;
const listeners = new Set<(id: string | null) => void>();
const emit = (id: string | null) => { currentId = id; listeners.forEach((l) => l(id)); };

export function speak(id: string, text: string, lang: Lang) {
  Speech.stop();
  emit(id);
  Speech.speak(text, {
    language: lang === 'ta' ? 'ta-IN' : 'en-IN',
    rate: lang === 'ta' ? 0.85 : 0.95,
    onDone: () => currentId === id && emit(null),
    onStopped: () => currentId === id && emit(null),
    onError: () => currentId === id && emit(null)
  });
}

export function stopSpeaking() {
  Speech.stop();
  emit(null);
}

/** Which text (by id) is being read aloud right now. */
export function useSpeaking(): string | null {
  const [id, setId] = useState<string | null>(currentId);
  useEffect(() => {
    listeners.add(setId);
    return () => { listeners.delete(setId); };
  }, []);
  return id;
}

export function toggleSpeak(id: string, text: string, lang: Lang) {
  if (currentId === id) stopSpeaking();
  else speak(id, text, lang);
}
