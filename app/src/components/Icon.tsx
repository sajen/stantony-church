import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { C } from '../theme';

// Line icons from the approved UI (24×24, stroke).
export const ICONS = {
  home: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M10 20v-6h4v6'],
  prayer: ['M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z', 'M12 7v7', 'M9.5 9.5h5'],
  contact: ['M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z'],
  about: ['M12 3a9 9 0 100 18 9 9 0 000-18z', 'M12 11v6', 'M12 7.5v.01'],
  today: ['M12 3v2', 'M12 19v2', 'M4.2 4.2l1.4 1.4', 'M18.4 18.4l1.4 1.4', 'M3 12h2', 'M19 12h2', 'M12 8a4 4 0 100 8 4 4 0 000-8z'],
  music: ['M9 18V5l12-2v13', 'M6 15a3 3 0 100 6 3 3 0 000-6z', 'M18 13a3 3 0 100 6 3 3 0 000-6z'],
  gear: ['M12 9a3 3 0 100 6 3 3 0 000-6z', 'M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z'],
  back: ['M15 5l-7 7 7 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  person: ['M12 12a4 4 0 100-8 4 4 0 000 8z', 'M4 21a8 8 0 0116 0'],
  pencil: ['M4 20h4L19 9l-4-4L4 16z', 'M14 6l4 4'],
  share: ['M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7', 'M16 6l-4-4-4 4', 'M12 2v13'],
  download: ['M12 3v12', 'M7 10.5l5 5 5-5', 'M4 19.5h16'],
  call: ['M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z'],
  map: ['M12 21s-7-6.2-7-11.5A7 7 0 0112 2.5a7 7 0 017 7C19 14.8 12 21 12 21z', 'M12 7a2.5 2.5 0 100 5 2.5 2.5 0 000-5z'],
  mail: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  clock: ['M12 3a9 9 0 100 18 9 9 0 000-18z', 'M12 7v5l3 2'],
  mass: ['M5 5h14v15H5z', 'M5 9h14', 'M9 3v3', 'M15 3v3', 'M12 11.5v6', 'M10 13.5h4'],
  people: ['M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7z', 'M2.5 20a6.5 6.5 0 0113 0', 'M16 4.3a3.5 3.5 0 010 6.4', 'M18 14a6.5 6.5 0 013.5 6'],
  plus: ['M12 5v14', 'M5 12h14'],
  sheet: ['M5 3h14v18H5z', 'M5 9h14', 'M5 15h14', 'M11 9v12'],
  megaphone: ['M4 10v4h3l9 5V5l-9 5z', 'M19 9.5a4 4 0 010 5'],
  picture: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 2.5-2.5L20 17', 'M15.5 8.5v.01'],
  chevron: ['M9 5l7 7-7 7']
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color = 'currentColor', strokeWidth = 1.8 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[name].map((d, i) => <Path key={i} d={d} />)}
    </Svg>
  );
}

export function PlayIcon({ size = 14, color = C.onDark }: { size?: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}><Path d="M7 4l13 8-13 8z" /></Svg>;
}

export function PauseIcon({ size = 14, color = C.onDark }: { size?: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}><Path d="M6 4h4v16H6zM14 4h4v16h-4z" /></Svg>;
}
