import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';

import { SessionProvider } from '@/components/session';
import { useThemeColors } from '@/lib/use-theme-color';

export default function RootLayout() {
  const { theme } = useUniwind();
  const [backgroundColor] = useThemeColors(['--color-background']);

  return (
    <GestureHandlerRootView>
      <SafeAreaProvider>
        <SessionProvider>
          <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor } }} />
        </SessionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
