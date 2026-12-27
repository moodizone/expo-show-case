import { type Href, router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Uniwind, useUniwind } from 'uniwind';

import { Screen } from '@/components/screen';
import { useSession } from '@/components/session';
import { Button } from '@/components/ui/button';
import { ArrowIcon } from '@/components/ui/icons';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';

const SCREENS: { title: string; href: Href }[] = [
  { title: 'Onboarding', href: '/onboarding' },
  { title: 'Sign in', href: '/sign-in' },
  { title: 'Sign up: name', href: '/sign-up' },
  { title: 'Sign up: password', href: '/sign-up/password' },
  { title: 'Sign up: phone and code', href: '/sign-up/phone' },
  { title: 'Sign up: Face ID', href: '/sign-up/face-id' },
  { title: 'Side menu', href: '/menu' },
  { title: 'Contacts', href: '/contacts' },
  { title: 'Settings', href: '/settings' },
  { title: 'Feed', href: '/feed' },
  { title: 'Feed: map', href: '/feed/map' },
  { title: 'Feed: posts', href: '/feed/posts' },
  { title: 'Feed: gallery', href: '/feed/gallery' },
  { title: 'Feed: full-screen cards', href: '/feed/cards' },
  { title: 'Feed: courses', href: '/feed/courses' },
  { title: 'Store', href: '/store' },
  { title: 'Store: gallery', href: '/store/gallery' },
  { title: 'Store: cart', href: '/store/cart' },
];

/** Not part of the design: a list to open every screen from. */
export default function Home() {
  const { theme } = useUniwind();
  const { setUser, user } = useSession();

  return (
    <Screen>
      <View className="gap-8 px-8 pt-10">
        <View>
          <Text variant="display">Marvie</Text>
          <Text className="mt-2" variant="subtitle">
            {user ? `Signed in as ${user}` : 'Showcase app'}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text>Dark theme</Text>
          <Switch
            accessibilityLabel="Dark theme"
            checked={theme === 'dark'}
            onCheckedChange={(dark) => Uniwind.setTheme(dark ? 'dark' : 'light')}
          />
        </View>

        <View className="gap-3">
          {SCREENS.map(({ href, title }) => (
            <Pressable
              accessibilityRole="link"
              className="min-h-14 flex-row items-center justify-between rounded-lg bg-muted px-4 active:opacity-80"
              key={title}
              onPress={() => router.push(href)}
            >
              <Text className="shrink">{title}</Text>
              <ArrowIcon color="--color-muted-foreground" size={20} />
            </Pressable>
          ))}
        </View>

        {user ? (
          <Button onPress={() => setUser(null)} variant="secondary">
            Sign out
          </Button>
        ) : null}
      </View>
    </Screen>
  );
}
