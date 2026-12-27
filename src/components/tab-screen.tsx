import { type Href, router } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BagIcon, BellIcon, HeartIcon, HomeIcon, MessageIcon } from '@/components/app-icons';
import { useCart } from '@/components/store';
import { TabBar, type TabBarItem } from '@/components/ui/tab-bar';
import { cartCount } from '@/lib/store';
import { cn } from '@/lib/utils';

type Tab = 'likes' | 'home' | 'contacts' | 'notifications' | 'cart';

const TABS: Record<Tab, Omit<TabBarItem, 'value'>> = {
  likes: { label: 'Likes', icon: HeartIcon },
  home: { label: 'Home', icon: HomeIcon },
  contacts: { label: 'Contacts', icon: MessageIcon },
  notifications: { label: 'Notifications', icon: BellIcon },
  cart: { label: 'Cart', icon: BagIcon },
};

const DEFAULT_TABS: Tab[] = ['likes', 'home', 'contacts'];

/** Opens the products you liked. */
const LIKES: Href = '/store/gallery?filter=liked';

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
  /** The current tab, if this screen belongs to one of them. */
  tab?: Tab;
  /** From start to end. */
  tabs?: Tab[];
  /** `circle` puts the current tab in a green circle. */
  variant?: 'plain' | 'circle';
  /** Another background, for a screen with a coloured top. */
  backgroundClassName?: string;
  children: ReactNode;
};

/** A screen with the tab bar on top of its content. */
export function TabScreen({
  backgroundClassName,
  children,
  tab,
  tabs = DEFAULT_TABS,
  variant,
}: TabScreenProps) {
  const cart = useCart();
  const keyboardOpen = useKeyboardOpen();
  const count = cartCount(cart);

  const openTab = (value: Tab) => {
    // Home is one page, so it also works from the pages it leads to.
    if (value === 'home') router.dismissTo('/');
    else if (value === tab) return;
    // These go back to a screen that is still open, or replace this one, so they never pile up.
    else if (value === 'likes') router.dismissTo(LIKES);
    else if (value === 'contacts') router.dismissTo('/contacts');
    // On top of this screen, because Back is the only way out of the cart.
    else if (value === 'cart') router.push('/store/cart');
    else router.dismissTo('/notifications');
  };

  return (
    <View
      className={cn(
        'flex-1 bg-background bg-linear-to-br from-background to-background-end',
        backgroundClassName,
      )}
    >
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        {children}
      </SafeAreaView>
      {keyboardOpen ? null : (
        <TabBar
          className="absolute start-0 end-0 bottom-0"
          items={tabs.map((value) => ({
            ...TABS[value],
            label:
              value === 'cart'
                ? `Cart, ${count} ${count === 1 ? 'item' : 'items'}`
                : TABS[value].label,
            value,
          }))}
          onValueChange={(value) => openTab(value as Tab)}
          value={tab ?? ''}
          variant={variant}
        />
      )}
    </View>
  );
}
