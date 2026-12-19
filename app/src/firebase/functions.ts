import { getApp } from '@react-native-firebase/app';
import { getFunctions, httpsCallable } from '@react-native-firebase/functions';

const FUNCTIONS_REGION = 'asia-south1'; // must match firebase-setup/functions/index.js

export async function callFunction<Req, Res>(name: string, data: Req, timeout = 30000): Promise<Res> {
  const call = httpsCallable<Req, Res>(getFunctions(getApp(), FUNCTIONS_REGION), name, { timeout });
  return (await call(data)).data;
}
