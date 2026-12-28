import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { goBack } from '@/components/screen';
import { Header } from '@/components/ui/header';
import { Text } from '@/components/ui/text';
import { useBottomSpace } from '@/lib/keyboard';
import { cn } from '@/lib/utils';

type PageProps = {
  /** Large, above the content. */
  title: string;
  /** Buttons in the top corner. */
  actions?: ReactNode;
  /** Stays at the bottom of the screen, e.g. the main button. */
  footer?: ReactNode;
  /** Space around the content. Turn it off for lists that run to the edges. */
  padded?: boolean;
  children: ReactNode;
};

/** A page that opens on top of another one, with a way back. These pages are not in the design. */
export function Page({ actions, children, footer, padded = true, title }: PageProps) {
  const bottomSpace = useBottomSpace();

  return (
    <View className="flex-1 bg-background bg-linear-to-br from-background to-background-end">
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header actions={actions} onBack={goBack} />
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView
            contentContainerClassName="w-full max-w-[520px] grow self-center"
            contentContainerStyle={{ paddingBottom: footer ? 24 : bottomSpace + 24 }}
            keyboardShouldPersistTaps="handled"
          >
            <Text className="px-7 pt-1 pb-5 text-[34px]" variant="display">
              {title}
            </Text>
            <View className={cn('grow', padded && 'px-7')}>{children}</View>
          </ScrollView>
          {footer ? (
            <View
              className="rounded-t-card bg-card px-7 pt-5 shadow-card"
              style={{ paddingBottom: bottomSpace + 16 }}
            >
              {footer}
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
