import { type Href, router } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeartIcon, HomeIcon, MessageIcon } from '@/components/app-icons';
import { MissingPage } from '@/components/missing-page';
import { TabBar } from '@/components/ui/tab-bar';

const TABS = [
  { value: 'likes', label: 'Likes', icon: HeartIcon },
  { value: 'home', label: 'Home', icon: HomeIcon },
  { value: 'contacts', label: 'Contacts', icon: MessageIcon },
];

const PAGES: Record<string, Href> = { home: '/', contacts: '/contacts' };

/** Space to leave at the end of a list, so its last row can scroll out from under the tab bar. */
export function useTabBarSpace() {
  return useSafeAreaInsets().bottom + 62 + 16;
}

/** Android makes the screen shorter for the keyboard, which would put the tab bar on top of it. */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return open;
}

type TabScreenProps = {
  /** The current tab, if this screen is one of them. */
  tab?: 'contacts';
  children: ReactNode;
};

/** A screen with the tab bar on top of its content. */
export function TabScreen({ children, tab }: TabScreenProps) {
  const [missing, setMissing] = useState<string | null>(null);
  const keyboardOpen = useKeyboardOpen();

  const openTab = (value: string) => {
    if (value === tab) return;
    const page = PAGES[value];
    if (page) router.dismissTo(page);
    else setMissing(TABS.find((item) => item.value === value)?.label ?? value);
  };

  return (
    <View className="flex-1 bg-background bg-linear-to-br from-background to-background-end">
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        {children}
      </SafeAreaView>
      {keyboardOpen ? null : (
        <TabBar
          className="absolute start-0 end-0 bottom-0"
          items={TABS}
          onValueChange={openTab}
          value={tab ?? ''}
        />
      )}
      <MissingPage onClose={() => setMissing(null)} page={missing} />
    </View>
  );
}
