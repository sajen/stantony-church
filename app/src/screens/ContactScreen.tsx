import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowCard } from '../components/GlowCard';
import { Icon, type IconName } from '../components/Icon';
import { Card, SectionTitle } from '../components/ui';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { fill, pick } from '../i18n';

/** Hide placeholders that weren't filled in yet. */
const val = (v?: string | null) => (v && v !== 'FILL_ME' ? v : '');

export default function ContactScreen() {
  const { t, lang } = useSettings();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { config } = useChurchData();
  const d = config?.donation ?? {};
  const c = config?.contact ?? {};

  const copy = async (text: string, label: string) => {
    await Clipboard.setStringAsync(text);
    toast(fill(t.copied, { label }));
  };

  const bankRows = ([
    ['accountName', val(d.accountName)],
    ['accountNo', val(d.accountNo)],
    ['ifsc', val(d.ifsc)],
    ['bankBranch', val(d.bankBranch)]
  ] as const).filter(([, v]) => !!v);

  const upi = val(d.upiId);
  const upiUri = upi ? `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent(val(d.accountName) || t.appName)}&cu=INR` : '';

  const phone = val(c.phone);
  const email = val(c.email);
  const address = pick(c.address, lang);
  const hasCoords = !!c.lat && !!c.lng;
  const mapsUrl = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || t.appName)}`;

  type ContactRow = { icon: IconName; label: string; value: string; onPress?: () => void };
  const allContacts: ContactRow[] = [
    { icon: 'call', label: t.contacts.phone, value: phone, onPress: phone ? () => Linking.openURL(`tel:${phone.replace(/\s/g, '')}`) : undefined },
    { icon: 'mail', label: t.contacts.email, value: email, onPress: email ? () => Linking.openURL(`mailto:${email}`) : undefined },
    { icon: 'map', label: t.contacts.address, value: address, onPress: () => Linking.openURL(mapsUrl) },
    { icon: 'clock', label: t.contacts.hours, value: pick(c.hours, lang) }
  ];
  const contacts = allContacts.filter((x) => !!x.value);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 4 }}>
        <Text style={[{ fontSize: 28, lineHeight: 36, color: C.text }, serif(lang)]}>{t.contactTitle}</Text>
        <Text style={[{ fontSize: 13, color: C.muted, marginTop: 4 }, sans(lang)]}>{t.contactSub}</Text>
      </View>

      {bankRows.length > 0 && (
        <GlowCard radius={24} style={{ marginHorizontal: 16, marginTop: 14, padding: 20 }}>
          <Text style={[{ fontSize: 11.5, color: C.goldLight }, sans(lang, 800)]}>{t.donation}</Text>
          {!!val(d.accountName) && <Text style={[{ fontSize: 19, lineHeight: 25, color: C.onDark, marginTop: 4 }, serif('en')]}>{d.accountName}</Text>}
          <View style={{ marginTop: 14, gap: 2, borderRadius: 16, overflow: 'hidden' }}>
            {bankRows.map(([key, value]) => (
              <View key={key} style={s.bankRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[{ fontSize: 11.5, color: C.goldLight }, sans(lang, 700)]}>{t.bank[key]}</Text>
                  <Text selectable style={[{ fontSize: 15, color: C.onDark, marginTop: 1, letterSpacing: 0.3 }, latin(700)]}>{value}</Text>
                </View>
                <Pressable onPress={() => copy(value, t.bank[key])} style={s.copyBtn}>
                  <Text style={[{ fontSize: 12, color: C.onDark }, sans(lang, 700)]}>{t.copy}</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </GlowCard>
      )}

      {!!upi && (
        <Card style={{ marginHorizontal: 16, marginTop: 12, borderRadius: 22, padding: 16, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <View style={{ width: 100, height: 100, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
            <QRCode value={upiUri} size={92} color={C.deep} backgroundColor={C.card} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 16, lineHeight: 21, color: C.text }, serif(lang)]}>{t.upiTitle}</Text>
            <Text selectable style={[{ fontSize: 13, color: C.textMid, marginTop: 3 }, latin(400)]}>{upi}</Text>
            <Pressable onPress={() => copy(upi, 'UPI ID')} style={s.upiBtn}>
              <Text style={[{ fontSize: 12, color: C.accent }, sans(lang, 800)]}>{t.copyUpi}</Text>
            </Pressable>
          </View>
        </Card>
      )}

      <View style={{ paddingHorizontal: 16, paddingTop: 22 }}>
        <SectionTitle>{t.office}</SectionTitle>
        {contacts.length > 0 && (
          <Card style={{ overflow: 'hidden' }}>
            {contacts.map((x, i) => (
              <Pressable key={x.label} onPress={x.onPress} disabled={!x.onPress} style={[s.contact, i > 0 && { borderTopWidth: 1, borderTopColor: C.divider }]}>
                <View style={s.contactIcon}><Icon name={x.icon} size={18} color={C.accent} /></View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[{ fontSize: 12, color: C.muted }, sans(lang, 700)]}>{x.label}</Text>
                  <Text style={[{ fontSize: 14, lineHeight: 20, color: C.text, marginTop: 1 }, sans(lang, 600)]}>{x.value}</Text>
                </View>
              </Pressable>
            ))}
          </Card>
        )}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          {!!phone && (
            <Pressable onPress={() => Linking.openURL(`tel:${phone.replace(/\s/g, '')}`)} style={[s.bigBtn, { backgroundColor: C.accent }]}>
              <Icon name="call" size={18} color={C.onDark} />
              <Text style={[{ fontSize: 14, color: C.onDark }, sans(lang, 800)]}>{t.call}</Text>
            </Pressable>
          )}
          <Pressable onPress={() => Linking.openURL(mapsUrl)} style={[s.bigBtn, { backgroundColor: C.card, borderWidth: 1, borderColor: C.border }]}>
            <Icon name="map" size={18} color={C.text} />
            <Text style={[{ fontSize: 14, color: C.text }, sans(lang, 800)]}>{t.directions}</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: C.tintDark },
  copyBtn: { borderWidth: 1, borderColor: C.goldLineStrong, borderRadius: 999, paddingHorizontal: 14, height: 36, alignItems: 'center', justifyContent: 'center' },
  upiBtn: { marginTop: 8, alignSelf: 'flex-start', backgroundColor: C.soft, borderRadius: 999, paddingHorizontal: 14, height: 38, alignItems: 'center', justifyContent: 'center' },
  contact: { flexDirection: 'row', gap: 14, paddingHorizontal: 16, paddingVertical: 14, alignItems: 'center' },
  contactIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  bigBtn: { flex: 1, minHeight: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }
});
