import { isRunningInExpoGo, reloadAppAsync } from 'expo';
import { I18nManager } from 'react-native';

/** React Native remembers the direction itself, and only uses a new one after a restart. */
export const isRightToLeft = () => I18nManager.isRTL;

/** Returns false in Expo Go, which takes the direction from the app config on every load. */
export function setRightToLeft(rightToLeft: boolean) {
  if (isRunningInExpoGo()) return false;
  I18nManager.allowRTL(rightToLeft);
  I18nManager.forceRTL(rightToLeft);
  reloadAppAsync('Changed the direction');
  return true;
}

/** Only browsers need props for this. */
export const directionProps = (_rightToLeft: boolean) => ({});
