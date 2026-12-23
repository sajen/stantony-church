// Inputs for the login and family editor screens.
import React, { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View, type KeyboardTypeOptions } from 'react-native';
import { Text, TextInput } from './AppText';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { C, latin, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { dateToYmd, fmtYmd, ymdToDate } from '../utils/dates';

export function Label({ children }: { children: React.ReactNode }) {
  const { lang } = useSettings();
  return <Text style={[{ fontSize: 12.5, color: C.textMid }, sans(lang, 700)]}>{children}</Text>;
}

export function Field({ label, value, onChangeText, keyboardType, secure, readOnly, placeholder, autoCapitalize = 'sentences', maxLength, big }: {
  label: string;
  value: string;
  onChangeText?: (v: string) => void;
  keyboardType?: KeyboardTypeOptions;
  secure?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  maxLength?: number;
  big?: boolean;
}) {
  const { lang } = useSettings();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={!readOnly}
        keyboardType={keyboardType}
        secureTextEntry={secure}
        placeholder={placeholder}
        placeholderTextColor={C.faint}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        maxLength={maxLength}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={[
          f.input,
          big && { height: 52, borderRadius: 14, backgroundColor: C.card },
          readOnly && { backgroundColor: C.chipIdle, color: C.textMid },
          focus && { borderColor: C.accent, borderWidth: 2 },
          sans(lang, 600)
        ]}
      />
    </View>
  );
}

export type ChipOption<V> = [value: V, label: string];

export function Chips<V extends string | boolean>({ label, options, value, onChange }: {
  label: string; options: ChipOption<V>[]; value: V; onChange: (v: V) => void;
}) {
  const { lang } = useSettings();
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map(([v, l]) => {
          const sel = v === value;
          return (
            <Pressable
              key={String(v)}
              onPress={() => onChange(v)}
              accessibilityRole="radio"
              accessibilityState={{ selected: sel }}
              style={[f.chip, sel ? { backgroundColor: C.accent, borderColor: C.accent } : null]}
            >
              <Text style={[{ fontSize: 14, color: sel ? C.onDark : C.text }, sans(lang, 700)]}>{l}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Date input: shows the date in words, opens the native picker. Value is 'YYYY-MM-DD' or ''. */
export function DateField({ label, value, onChange, format = fmtYmd, initial }: { label: string; value: string; onChange: (ymd: string) => void; format?: typeof fmtYmd; initial?: Date }) {
  const { t, lang } = useSettings();
  const [open, setOpen] = useState(false);
  const start = () => ymdToDate(value) || initial || new Date(2000, 0, 1);
  const [temp, setTemp] = useState<Date>(start);

  const openPicker = () => { setTemp(start()); setOpen(true); };
  const onAndroidChange = (e: DateTimePickerEvent, d?: Date) => {
    setOpen(false);
    if (e.type === 'set' && d) onChange(dateToYmd(d));
  };

  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable onPress={openPicker} style={[f.input, { flex: 1, justifyContent: 'center' }]} accessibilityRole="button" accessibilityLabel={label}>
          <Text style={[{ fontSize: 16, color: value ? C.text : C.faint }, sans(lang, 600)]}>{value ? format(value, t) : t.p.selectDate}</Text>
        </Pressable>
        {!!value && (
          <Pressable onPress={() => onChange('')} style={[f.chip, { minHeight: 48 }]} accessibilityLabel={t.p.clear}>
            <Text style={[{ fontSize: 13, color: C.textMid }, sans(lang, 700)]}>{t.p.clear}</Text>
          </Pressable>
        )}
      </View>

      {open && Platform.OS !== 'ios' && (
        <DateTimePicker value={temp} mode="date" maximumDate={new Date(2100, 0, 1)} onChange={onAndroidChange} />
      )}
      {Platform.OS === 'ios' && (
        <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
          <Pressable style={f.backdrop} onPress={() => setOpen(false)}>
            <Pressable style={f.sheet} onPress={() => {}}>
              <DateTimePicker
                value={temp}
                mode="date"
                display="inline"
                themeVariant="light"
                accentColor={C.accent}
                locale={lang === 'ta' ? 'ta-IN' : 'en-IN'}
                onChange={(_, d) => d && setTemp(d)}
              />
              <Pressable onPress={() => { onChange(dateToYmd(temp)); setOpen(false); }} style={f.done}>
                <Text style={[{ color: C.onDark, fontSize: 15 }, sans(lang, 800)]}>{t.p.done}</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      )}
    </View>
  );
}

export function ErrorBox({ children }: { children: React.ReactNode }) {
  const { lang } = useSettings();
  return (
    <View style={{ backgroundColor: C.dangerBg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11 }}>
      <Text style={[{ color: C.danger, fontSize: 13 }, sans(lang, 700)]}>{children}</Text>
    </View>
  );
}

const f = StyleSheet.create({
  input: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.inputBg, paddingHorizontal: 14, fontSize: 16, color: C.text, ...latin(600) },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: C.backdrop, justifyContent: 'center', padding: 20 },
  sheet: { backgroundColor: C.card, borderRadius: 20, padding: 12 },
  done: { marginTop: 8, backgroundColor: C.accent, borderRadius: 14, minHeight: 48, alignItems: 'center', justifyContent: 'center' }
});
