// Web stand-in for @react-native-firebase/messaging: announcements are not pushed to browsers.
export const getMessaging = () => null;
export async function subscribeToTopic(..._: unknown[]) {}
export async function unsubscribeFromTopic(..._: unknown[]) {}
export const onMessage = (..._: unknown[]) => () => {};
export const onNotificationOpenedApp = (..._: unknown[]) => () => {};
export async function getInitialNotification(..._: unknown[]) { return null; }
