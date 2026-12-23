// Admin: one list with everything the parish office can do.
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/AppText';
import { TopBar } from '../components/ui';
import { Icon, type IconName } from '../components/Icon';
import { Btn } from '../components/adminUi';
import { LookupModal, type LookupMode } from '../components/LookupModal';
import { C, cardBorder, latin, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useNewRequestCount } from '../firebase/requests';
import type { RootScreenProps } from '../navigation/types';

type Item = { icon: IconName; title: string; sub: string; go: () => void; badge?: number };

export default function AdminScreen({ navigation }: RootScreenProps<'Admin'>) {
  const { t, lang } = useSettings();
  const H = t.a.hub;
  const toast = useToast();
  const { status, adminName, signOut } = useAuth();
  const isAdmin = status === 'admin';
  const waiting = useNewRequestCount(isAdmin);
  const [lookup, setLookup] = useState<LookupMode | null>(null);
  if (!isAdmin) return null;

  const groups: [string, Item[]][] = [
    [H.families, [
      { icon: 'people', title: t.a.directory, sub: H.directorySub, go: () => navigation.navigate('Directory') },
      { icon: 'plus', title: t.p.create, sub: H.createSub, go: () => setLookup('create') },
      { icon: 'pencil', title: t.p.update, sub: H.updateSub, go: () => setLookup('update') },
      { icon: 'sheet', title: t.a.importTitle, sub: H.importSub, go: () => navigation.navigate('Import') }
    ]],
    [H.parish, [
      { icon: 'mass', title: t.r.title, sub: H.requestsSub, badge: waiting, go: () => navigation.navigate('Requests') },
      { icon: 'megaphone', title: t.news.title, sub: H.newsSub, go: () => navigation.navigate('Announcements') },
      { icon: 'picture', title: t.a.content, sub: H.contentSub, go: () => navigation.navigate('Content') }
    ]]
  ];
  const leave = async () => { navigation.popToTop(); await signOut(); toast(t.p.signedOut); };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar title={t.p.adminPanel} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {!!adminName && <Text style={[{ fontSize: 13.5, color: C.muted, marginLeft: 4, marginBottom: 14 }, sans(lang)]}>{adminName}</Text>}
        {groups.map(([title, items]) => (
          <View key={title} style={{ marginBottom: 22 }}>
            <Text style={[{ fontSize: 13.5, color: C.accent, marginLeft: 4, marginBottom: 8 }, sans(lang, 800)]}>{title}</Text>
            <View style={{ backgroundColor: C.card, borderRadius: 18, overflow: 'hidden', ...cardBorder }}>
              {items.map((x, i) => (
                <Pressable
                  key={x.title} onPress={x.go} accessibilityRole="button"
                  style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 13, minHeight: 68 }, i > 0 && { borderTopWidth: 1, borderTopColor: C.divider }, pressed && { backgroundColor: C.bgAlt }]}
                >
                  <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={x.icon} size={21} color={C.accent} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[{ fontSize: 15, lineHeight: 21, color: C.text }, sans(lang, 700)]}>{x.title}</Text>
                    <Text style={[{ fontSize: 12.5, lineHeight: 18, color: C.muted }, sans(lang)]}>{x.sub}</Text>
                  </View>
                  {!!x.badge && (
                    <View style={{ minWidth: 26, height: 26, borderRadius: 13, paddingHorizontal: 7, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={[{ fontSize: 13, color: C.onDark }, latin(800)]}>{x.badge}</Text>
                    </View>
                  )}
                  <Icon name="chevron" size={18} color={C.chevron} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
        <Btn kind="danger" label={t.p.adminSignOut} onPress={leave} />
      </ScrollView>
      <LookupModal mode={lookup} onClose={() => setLookup(null)} />
    </View>
  );
}
