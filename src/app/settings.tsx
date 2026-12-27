import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Uniwind, useUniwind } from 'uniwind';

import {
  BellIcon,
  BookmarkIcon,
  HeartIcon,
  HomeIcon,
  MessageIcon,
  StarIcon,
} from '@/components/app-icons';
import { MissingPage } from '@/components/missing-page';
import { useSession } from '@/components/session';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Avatar } from '@/components/ui/avatar';
import { IconTile, type IconTileProps } from '@/components/ui/icon-tile';
import { ListRow } from '@/components/ui/list-row';
import { Switch } from '@/components/ui/switch';

const Tile = (props: Pick<IconTileProps, 'icon' | 'tone'>) => (
  <IconTile size="sm" variant="solid" {...props} />
);

export default function Settings() {
  const { theme } = useUniwind();
  const { user } = useSession();
  const [messages, setMessages] = useState(true);
  const [notifications, setNotifications] = useState(false);
  const [missing, setMissing] = useState<string | null>(null);
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen>
      <ScrollView contentContainerStyle={{ paddingTop: 14, paddingBottom: tabBarSpace }}>
        <ListRow
          className="border-border border-y-[0.5px]"
          // The invisible mark keeps the number in order in right-to-left text.
          description={'\u200E+31 20 555 0123\nalice@example.com'}
          onPress={() => setMissing('Profile')}
          startSlot={<Avatar alt="" fallback="👩🏾" tone="sunglow" />}
          title={user ?? 'Alice Smith'}
        />

        <View className="mt-6 bg-card">
          <ListRow
            onPress={() => setMissing('Favourites')}
            separator="edge"
            startSlot={<Tile icon={HeartIcon} tone="coral" />}
            title="Favourites"
          />
          <ListRow
            onPress={() => setMissing('Bookmarks')}
            separator="edge"
            startSlot={<Tile icon={BookmarkIcon} tone="sunglow" />}
            title="Bookmarks"
          />
          <ListRow
            onPress={() => setMissing('Addresses')}
            startSlot={<Tile icon={HomeIcon} tone="meadow" />}
            title="Addresses"
          />
        </View>

        <View className="mt-6 bg-card">
          <ListRow
            endSlot={
              <Switch
                accessibilityLabel="Dark theme"
                checked={theme === 'dark'}
                onCheckedChange={(dark) => Uniwind.setTheme(dark ? 'dark' : 'light')}
              />
            }
            separator="title"
            startSlot={<Tile icon={StarIcon} tone="sunglow" />}
            title="Dark theme"
          />
          <ListRow
            endSlot={
              <Switch
                accessibilityLabel="Messages"
                checked={messages}
                onCheckedChange={setMessages}
              />
            }
            separator="title"
            startSlot={<Tile icon={MessageIcon} tone="coral" />}
            title="Messages"
          />
          <ListRow
            endSlot={
              <Switch
                accessibilityLabel="Notifications"
                checked={notifications}
                onCheckedChange={setNotifications}
              />
            }
            separator="edge"
            startSlot={<Tile icon={BellIcon} tone="meadow" />}
            title="Notifications"
          />
          <ListRow
            badge={3}
            onPress={() => setMissing('Invitations')}
            separator="edge"
            startSlot={<Tile icon={HeartIcon} tone="coral" />}
            title="Invitations"
          />
          <ListRow
            onPress={() => setMissing('Reading list')}
            startSlot={<Tile icon={BookmarkIcon} tone="sunglow" />}
            title="Reading list"
          />
        </View>
      </ScrollView>
      <MissingPage onClose={() => setMissing(null)} page={missing} />
    </TabScreen>
  );
}
