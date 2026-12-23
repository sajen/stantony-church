// Web stand-in for @react-native-community/datetimepicker: the browser's own date / time input,
// opened straight away. Calls onChange like the Android picker: { type: 'set' | 'dismissed' }.
import React, { useEffect, useRef } from 'react';
import { C } from '../../theme';

type Props = { value: Date; mode?: 'date' | 'time'; maximumDate?: Date; minimumDate?: Date; onChange?: (e: { type: 'set' | 'dismissed' }, d?: Date) => void; [k: string]: unknown };
const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export type DateTimePickerEvent = { type: 'set' | 'dismissed' };

export default function DateTimePicker({ value, mode = 'date', maximumDate, minimumDate, onChange }: Props) {
  const el = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    const i = el.current;
    if (!i) return;
    i.focus();
    try { i.showPicker?.(); } catch {}
  }, []);
  const finish = (v: string) => {
    if (done.current) return;
    done.current = true;
    if (!v) { onChange?.({ type: 'dismissed' }); return; }
    if (mode === 'time') {
      const [h, m] = v.split(':').map(Number);
      const d = new Date(value); d.setHours(h, m, 0, 0);
      onChange?.({ type: 'set' }, d);
    } else {
      const [y, mo, da] = v.split('-').map(Number);
      onChange?.({ type: 'set' }, new Date(y, mo - 1, da));
    }
  };
  return React.createElement('input', {
    ref: el,
    type: mode,
    defaultValue: mode === 'time' ? `${pad(value.getHours())}:${pad(value.getMinutes())}` : ymd(value),
    max: maximumDate && mode === 'date' ? ymd(maximumDate) : undefined,
    min: minimumDate && mode === 'date' ? ymd(minimumDate) : undefined,
    onChange: (e: { target: HTMLInputElement }) => finish(e.target.value),
    onBlur: (e: { target: HTMLInputElement }) => { if (!done.current) finish(e.target.value === (mode === 'time' ? '' : ymd(value)) ? '' : e.target.value); },
    style: { fontSize: 16, padding: 10, borderRadius: 12, border: `1px solid ${C.borderInput}`, color: C.text, backgroundColor: C.inputBg, marginTop: 6 }
  });
}
