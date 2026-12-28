import { Stack } from 'expo-router';

import { SignUpDraftProvider } from '@/components/sign-up-draft';
import { useThemeColors } from '@/lib/use-theme-color';

export default function SignUpLayout() {
  const [backgroundColor] = useThemeColors(['--color-background']);

  return (
    <SignUpDraftProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor } }} />
    </SignUpDraftProvider>
  );
}
