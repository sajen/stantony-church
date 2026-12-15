// Every colour in the app lives here ("Franciscan Brown", from the approved UI).
// Views use C.<name> (re-exported by theme.ts) and never a hex / rgba value directly.
// app.json can't import this file: its splash, icon and notification colours are set there.

export const C = {
  // Brand
  accent: '#5a3825',
  deep: '#3e2618',
  dark: '#2e2119',
  soft: '#f1e4d3',
  gold: '#c99a3f',
  goldLight: '#e8c98a',
  goldText: '#f0dfc6',

  // Backgrounds
  bg: '#fbf6ee',
  bgAlt: '#f6efe5',
  bgTranslucent: 'rgba(251,246,238,0.95)',  // round buttons over photos
  card: '#ffffff',
  inputBg: '#fbf8f3',
  segment: '#efe4d5',
  chipIdle: '#f3eadf',
  imagePlaceholder: '#d9c8b4',              // behind slides while they load
  splashBg: '#ffffff',                      // must match the splash backgroundColor in app.json
  tabBar: '#f5ebdf',                        // Android
  tabBarIos: 'rgba(255,255,255,0.97)',

  // Text and icons on light backgrounds
  text: '#2e2119',
  textSoft: '#4b3c30',
  textMid: '#5d4c3e',
  muted: '#85725f',
  faint: '#c4ad92',
  chevron: '#a89178',

  // Text and icons on brown or photo backgrounds
  onDark: '#ffffff',
  onDarkSoft: 'rgba(255,255,255,0.9)',
  onDarkFaint: 'rgba(255,255,255,0.8)',
  onDarkMuted: '#cbb79f',

  // Borders and lines
  border: '#eadccb',
  borderInput: '#e2d3c0',
  borderDashed: '#c9b297',
  divider: '#f3eadf',
  track: '#d8c7b2',                         // switch track, sheet handle
  goldLineStrong: 'rgba(232,201,138,0.6)',
  goldLineMid: 'rgba(232,201,138,0.55)',
  goldLine: 'rgba(232,201,138,0.5)',
  goldLineSoft: 'rgba(232,201,138,0.38)',

  // Overlays and shadows
  backdrop: 'rgba(30,16,8,0.55)',           // behind modals
  viewerBackdrop: 'rgba(20,10,4,0.94)',     // behind the full-size picture pop-up
  scrim: '#1e1008',                         // photo gradients (opacity set on the gradient)
  tintLight: 'rgba(255,255,255,0.1)',       // lighter patch on brown
  tintDark: 'rgba(0,0,0,0.16)',             // darker patch on brown
  tintDarkStrong: 'rgba(0,0,0,0.2)',
  shadow: '#000000',

  // Status
  danger: '#8a2a1a',
  dangerBg: '#fbe6e1',
  okFg: '#2f5a1c',
  okBg: '#e3f0dc'
} as const;
