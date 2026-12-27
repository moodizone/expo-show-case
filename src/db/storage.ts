import Storage from 'expo-sqlite/kv-store';

/** On phones, rows in a small SQLite database. `storage.web.ts` is the same for browsers. */
export const storage = {
  get: (key: string) => Storage.getItemSync(key),
  set: (key: string, value: string) => Storage.setItemSync(key, value),
};
