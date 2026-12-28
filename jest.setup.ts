import { setUpTests } from 'react-native-reanimated';

// Without a phone there is no second thread for animations, so use the library's own stand-in.
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));

setUpTests();

// Metro turns this file into styles. Jest cannot read it, and the tests do not look at styles.
jest.mock('./src/global.css', () => ({}));

// The database, but in memory, and new for every test.
const mockRows = new Map<string, string>();
jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: (key: string) => mockRows.get(key) ?? null,
  setItemSync: (key: string, value: string) => mockRows.set(key, value),
}));

beforeEach(() => {
  mockRows.clear();
  require('@/db/database').reopenDatabase();
});
