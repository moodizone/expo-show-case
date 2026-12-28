import { act, renderHook } from '@testing-library/react-native';
import { Keyboard } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useBottomSpace } from '@/lib/keyboard';

test('a footer leaves no space for the navigation bar while the keyboard covers it', async () => {
  const listeners: Record<string, () => void> = {};
  jest.spyOn(Keyboard, 'addListener').mockImplementation((name, listener) => {
    listeners[name] = listener as () => void;
    return { remove: jest.fn() } as never;
  });
  const { result } = await renderHook(() => useBottomSpace(), {
    wrapper: ({ children }) => (
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 411, height: 891 },
          insets: { top: 36, right: 0, bottom: 48, left: 0 },
        }}
      >
        {children}
      </SafeAreaProvider>
    ),
  });

  expect(result.current).toBe(48);
  await act(async () => listeners.keyboardDidShow?.());
  expect(result.current).toBe(0);
  await act(async () => listeners.keyboardDidHide?.());
  expect(result.current).toBe(48);
});
