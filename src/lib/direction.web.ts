import type { ViewProps } from 'react-native';

import { readTable, updateTable } from '@/db/database';

export const isRightToLeft = () => readTable('settings').rightToLeft;

export function setRightToLeft(rightToLeft: boolean) {
  updateTable('settings', (settings) => ({ ...settings, rightToLeft }));
  return true;
}

/** For the view around the whole app. The page gets it too, for styles that look at the document. */
export function directionProps(rightToLeft: boolean) {
  const dir = rightToLeft ? 'rtl' : 'ltr';
  if (typeof document !== 'undefined') document.documentElement.dir = dir;
  return { dir, style: { flex: 1 } } as ViewProps;
}
