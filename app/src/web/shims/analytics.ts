// Web stand-in for @react-native-firebase/analytics: nothing is sent from the website yet
// (Google Analytics is not enabled for the project).
export const getAnalytics = () => null;
export async function logEvent(..._: unknown[]) {}
export async function setUserId(..._: unknown[]) {}
export async function setUserProperty(..._: unknown[]) {}
