// Building blocks shared by the admin, request and announcement screens.
import { sheetFrame } from '../web/layout';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from './AppText';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Field, Label } from './formFields';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { fmtTime } from '../utils/dates';
import type { Localized } from '../i18n';

export function Btn({ label, onPress, busy, kind = 'main', disabled, flex }: {
  label: string; onPress: () => void; busy?: boolean; disabled?: boolean; flex?: boolean; kind?: 'main' | 'plain' | 'danger';
}) {
  const { lang } = useSettings();
  const color = kind === 'main' ? C.onDark : kind === 'danger' ? C.danger : C.accent;
  return (
    <Pressable
      onPress={onPress} disabled={busy || disabled} accessibilityRole="button"
      style={[u.btn, flex && { flex: 1 }, kind === 'main' ? { backgroundColor: C.accent } : { borderWidth: 1, borderColor: kind === 'danger' ? C.danger : C.borderInput, backgroundColor: C.card }, disabled && { opacity: 0.5 }]}
    >
      {busy ? <ActivityIndicator color={color} /> : <Text style={[{ fontSize: 14, color, textAlign: 'center' }, sans(lang, 800)]}>{label}</Text>}
    </Pressable>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  const { lang } = useSettings();
  return <Text style={[{ color: C.muted, fontSize: 13.5, textAlign: 'center', padding: 24 }, sans(lang)]}>{children}</Text>;
}

export const Loading = () => <ActivityIndicator color={C.accent} style={{ padding: 30 }} />;

/** One row of choices that scrolls sideways. */
export function Pills<V extends string>({ options, value, onChange }: { options: [value: V, label: string][]; value: V; onChange: (v: V) => void }) {
  const { lang } = useSettings();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">
      {options.map(([v, label]) => {
        const on = v === value;
        return (
          <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="button" accessibilityState={{ selected: on }} style={[u.pill, on && { backgroundColor: C.accent, borderColor: C.accent }]}>
            <Text style={[{ fontSize: 13, color: on ? C.onDark : C.text }, sans(lang, 700)]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function MultiChips({ label, options, value, onChange }: { label: string; options: [id: string, label: string][]; value: string[]; onChange: (v: string[]) => void }) {
  const { lang } = useSettings();
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map(([id, l]) => {
          const on = value.includes(id);
          return (
            <Pressable key={id} onPress={() => onChange(on ? value.filter((x) => x !== id) : [...value, id])} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={[u.pill, on && { backgroundColor: C.accent, borderColor: C.accent }]}>
              <Text style={[{ fontSize: 13, color: on ? C.onDark : C.text }, sans(lang, 700)]}>{on ? '✓ ' : ''}{l}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const { lang } = useSettings();
  return (
    <TextInput
      value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.faint} accessibilityLabel={placeholder}
      autoCorrect={false} autoCapitalize="none" returnKeyType="search" clearButtonMode="while-editing"
      style={[{ height: 48, borderRadius: 14, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.card, paddingHorizontal: 16, fontSize: 15, color: C.text }, sans(lang, 600)]}
    />
  );
}

/** Several lines of text. */
export function TextArea({ label, value, onChangeText, maxLength = 500 }: { label: string; value: string; onChangeText: (v: string) => void; maxLength?: number }) {
  const { lang } = useSettings();
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput
        value={value} onChangeText={onChangeText} multiline maxLength={maxLength} textAlignVertical="top" accessibilityLabel={label}
        style={[{ minHeight: 96, borderRadius: 12, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.inputBg, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15.5, color: C.text }, sans(lang, 600)]}
      />
    </View>
  );
}

/** The same text in Tamil and English. */
export function LocalFields({ label, value, onChange, long }: { label: string; value: Localized; onChange: (v: Localized) => void; long?: boolean }) {
  const F = long ? TextArea : Field;
  return (
    <>
      <F label={`${label} · தமிழ்`} value={value.ta || ''} onChangeText={(ta: string) => onChange({ ...value, ta })} />
      <F label={`${label} · English`} value={value.en || ''} onChangeText={(en: string) => onChange({ ...value, en })} />
    </>
  );
}
export const hasText = (v: Localized) => !!(v.en?.trim() || v.ta?.trim());

/** Time of day, 'HH:mm'. */
export function TimeField({ label, value, onChange }: { label?: string; value: string; onChange: (v: string) => void }) {
  const { t, lang } = useSettings();
  const [open, setOpen] = useState(false);
  const [h, m] = (value || '06:00').split(':').map(Number);
  const asDate = new Date(2000, 0, 1, h || 0, m || 0);
  const set = (d: Date) => onChange(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
  return (
    <View style={{ gap: 6 }}>
      {!!label && <Label>{label}</Label>}
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityLabel={label || t.a.time} style={u.time}>
        <Text style={[{ fontSize: 15, color: value ? C.text : C.faint }, sans(lang, 600)]}>{value ? fmtTime(value, lang) : t.a.time}</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          value={asDate} mode="time" display={Platform.OS === 'ios' ? 'spinner' : 'default'} themeVariant="light"
          onChange={(e, d) => { if (Platform.OS !== 'ios') setOpen(false); if (e.type === 'set' && d) set(d); }}
        />
      )}
    </View>
  );
}

export function Badge({ text, good }: { text: string; good?: boolean }) {
  const { lang } = useSettings();
  return (
    <View style={{ borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: good === undefined ? C.soft : good ? C.okBg : C.dangerBg }}>
      <Text style={[{ fontSize: 11.5, color: good === undefined ? C.accent : good ? C.okFg : C.danger }, sans(lang, 800)]}>{text}</Text>
    </View>
  );
}

export const u = StyleSheet.create({
  btn: { minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  pill: { minHeight: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  time: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.inputBg, paddingHorizontal: 14, justifyContent: 'center', ...latin(600) },
  select: { flex: 1, minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 14, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.card, paddingHorizontal: 14, paddingVertical: 6 },
  box: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 16, gap: 12 }
});

/** A drop-down: shows the chosen value, opens the full list in a sheet. */
export function Select({ label, options, value, onChange }: { label: string; options: [value: string, label: string][]; value: string; onChange: (v: string) => void }) {
  const { t, lang } = useSettings();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const chosen = options.find(([v]) => v === value)?.[1] || '';
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={`${label}: ${chosen}`} style={u.select}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={[{ fontSize: 11, lineHeight: 15, color: C.muted }, sans(lang, 700)]}>{label}</Text>
          <Text numberOfLines={1} style={[{ fontSize: 14, lineHeight: 20, color: C.text }, sans(lang, 700)]}>{chosen}</Text>
        </View>
        <View style={{ transform: [{ rotate: '90deg' }] }}><Icon name="chevron" size={16} color={C.accent} /></View>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)} statusBarTranslucent navigationBarTranslucent>
        <Pressable style={{ flex: 1, backgroundColor: C.backdrop, justifyContent: 'flex-end' }} onPress={() => setOpen(false)} accessibilityLabel={t.close}>
          <Pressable onPress={() => {}} style={{ ...sheetFrame, maxHeight: '75%', backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 18, paddingBottom: insets.bottom + 8 }}>
            <Text style={[{ fontSize: 17, color: C.accent, paddingHorizontal: 20, paddingBottom: 10 }, serif(lang)]}>{label}</Text>
            <ScrollView>
              {options.map(([v, l]) => (
                <Pressable key={v} onPress={() => { onChange(v); setOpen(false); }} accessibilityRole="radio" accessibilityState={{ selected: v === value }} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, borderTopWidth: 1, borderTopColor: C.divider }}>
                  <Text style={[{ flex: 1, fontSize: 15, color: v === value ? C.accent : C.text }, sans(lang, v === value ? 800 : 600)]}>{l}</Text>
                  {v === value && <Text style={[{ fontSize: 16, color: C.accent }, latin(800)]}>✓</Text>}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

/** A few choices of equal width; `perRow` wraps them into rows. */
export function Segments<V extends string>({ options, value, onChange, perRow }: { perRow?: number; options: [value: V, label: string][]; value: V; onChange: (v: V) => void }) {
  const { lang } = useSettings();
  return (
    <View style={{ flexDirection: 'row', flexWrap: perRow ? 'wrap' : 'nowrap', backgroundColor: C.segment, borderRadius: 14, padding: 4 }}>
      {options.map(([v, l]) => (
        <Pressable key={v} onPress={() => onChange(v)} accessibilityRole="tab" accessibilityState={{ selected: v === value }} style={{ flexGrow: 1, flexShrink: 1, flexBasis: perRow ? `${100 / perRow}%` : 0, minHeight: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, backgroundColor: v === value ? C.card : 'transparent' }}>
          <Text numberOfLines={2} style={[{ fontSize: 13, textAlign: 'center', color: v === value ? C.accent : C.textMid }, sans(lang, v === value ? 800 : 600)]}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}
