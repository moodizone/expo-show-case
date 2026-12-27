import { type Href, router } from 'expo-router';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  type AppIconProps,
  BagIcon,
  BellIcon,
  CardIcon,
  ChatsIcon,
  GearIcon,
  StarIcon,
} from '@/components/app-icons';
import { useSession } from '@/components/session';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { SideMenu } from '@/components/ui/side-menu';
import { Text } from '@/components/ui/text';

/** Items without a page of their own only change the page behind the menu. */
const ITEMS: { label: string; icon: ComponentType<AppIconProps>; href?: Href }[] = [
  { label: 'Shop', icon: BagIcon },
  { label: 'Payment', icon: CardIcon },
  { label: 'Chat', icon: ChatsIcon, href: '/contacts' },
  { label: 'Notifications', icon: BellIcon },
  { label: 'Settings', icon: GearIcon, href: '/settings' },
  { label: 'Rate Us', icon: StarIcon },
];

export default function Menu() {
  const { user } = useSession();
  // The design shows the open menu.
  const [open, setOpen] = useState(true);
  const [page, setPage] = useState('Shop');

  return (
    <SideMenu
      footer={
        <Button className="ms-[31px] mt-5 w-40" onPress={() => setOpen(false)}>
          Next
        </Button>
      }
      header={
        <View className="gap-3 pb-1.5">
          <View className="ms-[21px] self-start rounded-[34px] border border-border border-dashed p-2">
            <Avatar
              alt=""
              className="bg-[#edf1fa]"
              fallback={<Text className="text-5xl">🐥</Text>}
              shape="square"
              size="lg"
            />
          </View>
          <Text className="ms-[29px] text-2xl" variant="title">
            {user ?? 'Shelly'}
          </Text>
        </View>
      }
      items={ITEMS.map(({ href, icon, label }) => ({
        icon,
        label,
        onPress: () => (href ? router.push(href) : setPage(label)),
      }))}
      onOpenChange={setOpen}
      open={open}
    >
      <PageBehind onOpenMenu={() => setOpen(true)} title={page} />
    </SideMenu>
  );
}

/** A simple stand-in for the feed in the design. */
function PageBehind({ onOpenMenu, title }: { onOpenMenu: () => void; title: string }) {
  const insets = useSafeAreaInsets();
  const [place, setPlace] = useState('all');

  return (
    <View className="flex-1 bg-muted" style={{ paddingTop: insets.top + 11 }}>
      <View>
        <Chips
          accessibilityLabel="Place"
          contentContainerClassName="px-7"
          onValueChange={setPlace}
          options={[
            { value: 'all', label: 'All' },
            { value: 'party', label: 'Party', icon: '🎉' },
            { value: 'camping', label: 'Camping', icon: '🏕️' },
          ]}
          value={place}
        />
      </View>
      <View className="gap-5 px-7 pt-7">
        <View className="h-[190px] overflow-hidden rounded-card bg-coral-300">
          <View className="h-[110px] p-6">
            <Text className="text-white" variant="title">
              {title}
            </Text>
          </View>
          <View className="flex-1 bg-coral-400" />
        </View>
        <View className="h-[190px] rounded-card bg-meadow-300" />
        <Button onPress={onOpenMenu}>Open the menu</Button>
      </View>
    </View>
  );
}
