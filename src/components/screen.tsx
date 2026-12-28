import { type Href, router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';

/** Goes back, or to the list of screens if this screen was opened directly. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/' as Href);
}

/** The background these screens share: plain white in light, the theme's gradient in dark. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1 bg-white dark:bg-background dark:bg-linear-to-br dark:from-background dark:to-background-end">
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView
            contentContainerClassName="w-full max-w-[440px] grow self-center pb-6"
            // The first tap on a button counts, instead of only closing the keyboard.
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

type AuthScreenProps = { title: string; subtitle: string; children: ReactNode };

export function AuthScreen({ children, subtitle, title }: AuthScreenProps) {
  return (
    <Screen>
      {/* The design's space above the logo, which gives way on short screens. */}
      <View className="max-h-[95px] min-h-6 grow" />
      <View className="px-8">
        <View className="h-[43px] w-[45px] rounded-lg bg-linear-to-b bg-primary from-primary-start to-primary-end shadow-button" />
        <Text className="mt-7" variant="display">
          {title}
        </Text>
        <Text className="mt-2" variant="subtitle">
          {subtitle}
        </Text>
        <View className="mt-9">{children}</View>
      </View>
    </Screen>
  );
}
