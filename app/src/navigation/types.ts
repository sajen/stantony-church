import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { PrayerGroup } from '../content/prayers';

export type TabParamList = {
  Home: undefined;
  Prayer: { group?: PrayerGroup } | undefined;
  Contact: undefined;
  About: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Reader: { id: string };
  Today: undefined;
  Songs: undefined;
  Login: { next?: 'Requests' } | undefined;
  Profile: { code: string };
  Admin: undefined;
  Directory: undefined;
  Import: undefined;
  Requests: undefined;
  Announcements: undefined;
  Content: undefined;
  Editor: { code: string; isNew: boolean };
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
