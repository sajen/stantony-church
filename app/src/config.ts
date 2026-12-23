import { Platform } from 'react-native';

/** The church website (the web build of this app). Change here when the final web address is decided. */
export const WEB_URL = 'https://antonychurch-tbm.web.app';

/** Donation details (bank, UPI) are shown on the website only; the Play Store app links there. */
export const DONATE_URL = `${WEB_URL}/contact`;
export const showDonation = Platform.OS === 'web';
