import { reloadAppAsync } from 'expo';
import { I18nManager } from 'react-native';

/** React Native remembers the direction itself, and only uses a new one after a restart. */
export const isRightToLeft = () => I18nManager.isRTL;

export function setRightToLeft(rightToLeft: boolean) {
  I18nManager.allowRTL(rightToLeft);
  I18nManager.forceRTL(rightToLeft);
  reloadAppAsync('Changed the direction');
}

/** Only browsers need props for this. */
export const directionProps = (_rightToLeft: boolean) => ({});
