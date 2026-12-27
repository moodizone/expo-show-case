import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useUniwind } from 'uniwind';

import { applyTheme, fillActivity } from '@/db/actions';
import { useTable } from '@/db/database';
import { directionProps } from '@/lib/direction';
import { useThemeColors } from '@/lib/use-theme-color';

export default function RootLayout() {
  const { theme } = useUniwind();
  const { rightToLeft } = useTable('settings');
  const [backgroundColor] = useThemeColors(['--color-background']);

  useEffect(() => {
    applyTheme();
    fillActivity();
    // The app may come back on another day.
    const subscription = AppState.addEventListener('change', () => fillActivity());
    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView {...directionProps(rightToLeft)}>
      <SafeAreaProvider>
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor } }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
