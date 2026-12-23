import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopBar } from '../components/ui';
import { C, latin, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { prayersIn, preview } from '../content/prayers';
import type { RootScreenProps } from '../navigation/types';

// Songs from the parish booklet (Tamil only). Opened from the music button on the Prayer page.
export default function SongsScreen({ navigation }: RootScreenProps<'Songs'>) {
  const { t } = useSettings();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar title={t.songs} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 24 + insets.bottom }}>
        {prayersIn('songs').map((p, i) => (
          <Pressable
            key={p.id}
            onPress={() => navigation.navigate('Reader', { id: p.id })}
            style={({ pressed }) => [s.item, pressed && { transform: [{ scale: 0.98 }] }]}
          >
            <View style={s.num}><Text style={[{ fontSize: 16, color: C.accent }, latin(700)]}>{i + 1}</Text></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[{ fontSize: 15, color: C.text }, sans('ta', 700)]}>{p.ta[0]}</Text>
              <Text numberOfLines={1} style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans('ta')]}>{preview(p.ta[1])}</Text>
            </View>
            <Text style={{ color: C.faint, fontSize: 22 }}>›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 14, minHeight: 68 },
  num: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }
});
