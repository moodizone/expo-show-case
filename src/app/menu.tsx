import { type Href, router } from 'expo-router';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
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
import { GalleryTiles } from '@/components/gallery-tiles';
import { MissingPage } from '@/components/missing-page';
import { useSession } from '@/components/session';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { SideMenu } from '@/components/ui/side-menu';
import { Text } from '@/components/ui/text';
import type { GalleryCategory } from '@/lib/gallery';

const ITEMS: { label: string; icon: ComponentType<AppIconProps>; href?: Href }[] = [
  { label: 'Shop', icon: BagIcon, href: '/store' },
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
  const [missing, setMissing] = useState<string | null>(null);

  return (
    <>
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
          onPress: () => (href ? router.push(href) : setMissing(label)),
        }))}
        onOpenChange={setOpen}
        open={open}
      >
        <PageBehind onOpenMenu={() => setOpen(true)} />
      </SideMenu>
      <MissingPage onClose={() => setMissing(null)} page={missing} />
    </>
  );
}

/** The gallery from the feed, with a filter on top. */
function PageBehind({ onOpenMenu }: { onOpenMenu: () => void }) {
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState<'all' | GalleryCategory>('all');

  return (
    <ScrollView
      className="flex-1 bg-muted"
      contentContainerStyle={{ paddingTop: insets.top + 11, paddingBottom: insets.bottom + 24 }}
    >
      <View>
        <Chips
          accessibilityLabel="Category"
          contentContainerClassName="px-7"
          onValueChange={setCategory}
          options={[
            { value: 'all', label: 'All' },
            { value: 'party', label: 'Party', icon: '🎉' },
            { value: 'camping', label: 'Camping', icon: '🏕️' },
          ]}
          value={category}
        />
      </View>
      <View className="gap-7 px-7 pt-7">
        <GalleryTiles category={category === 'all' ? undefined : category} />
        <Button onPress={onOpenMenu}>Open the menu</Button>
      </View>
    </ScrollView>
  );
}
