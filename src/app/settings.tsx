import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useUniwind } from 'uniwind';

import {
  BagIcon,
  BellIcon,
  BookmarkIcon,
  GridIcon,
  HeartIcon,
  HomeIcon,
  MessageIcon,
  MoveIcon,
  StarIcon,
  TrashIcon,
} from '@/components/app-icons';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { IconTile, type IconTileProps } from '@/components/ui/icon-tile';
import { UserIcon } from '@/components/ui/icons';
import { ListRow } from '@/components/ui/list-row';
import { Sheet } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { changeSettings, signOut } from '@/db/actions';
import { resetDatabase, useTable } from '@/db/database';
import { isRightToLeft, setRightToLeft } from '@/lib/direction';

const open = (href: Href) => router.push(href);

const Tile = (props: Pick<IconTileProps, 'icon' | 'tone'>) => (
  <IconTile size="sm" variant="solid" {...props} />
);

export default function Settings() {
  const { theme } = useUniwind();
  const user = useTable('user');
  const { messages, notifications } = useTable('settings');
  const invitations = useTable('invitations');
  const [resetting, setResetting] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen>
      <ScrollView contentContainerStyle={{ paddingTop: 14, paddingBottom: tabBarSpace }}>
        <ListRow
          className="border-border border-y-[0.5px]"
          // The invisible mark keeps the number in order in right-to-left text.
          description={`\u200E${user?.phone ?? '+31 20 555 0123'}\n${user?.email ?? 'alice@example.com'}`}
          onPress={() => open('/profile')}
          startSlot={
            <Avatar alt="" fallback={user?.emoji ?? '👩🏾'} tone={user?.tone ?? 'sunglow'} />
          }
          title={user?.name ?? 'Alice Smith'}
        />

        <View className="mt-6 bg-card">
          <ListRow
            onPress={() => open('/store/gallery?filter=liked')}
            separator="edge"
            startSlot={<Tile icon={HeartIcon} tone="coral" />}
            title="Favourites"
          />
          <ListRow
            onPress={() => open('/bookmarks')}
            separator="edge"
            startSlot={<Tile icon={BookmarkIcon} tone="sunglow" />}
            title="Bookmarks"
          />
          <ListRow
            onPress={() => open('/addresses')}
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
                onCheckedChange={(dark) => changeSettings({ theme: dark ? 'dark' : 'light' })}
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
                onCheckedChange={(checked) => changeSettings({ messages: checked })}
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
                onCheckedChange={(checked) => changeSettings({ notifications: checked })}
              />
            }
            separator="edge"
            startSlot={<Tile icon={BellIcon} tone="meadow" />}
            title="Notifications"
          />
          <ListRow
            badge={invitations.length}
            onPress={() => open('/invitations')}
            separator="edge"
            startSlot={<Tile icon={HeartIcon} tone="coral" />}
            title="Invitations"
          />
          <ListRow
            onPress={() => open('/reading')}
            startSlot={<Tile icon={BookmarkIcon} tone="sunglow" />}
            title="Reading list"
          />
        </View>

        {/* Not in the design. */}
        <View className="mt-6 bg-card">
          <ListRow
            onPress={() => open('/orders')}
            separator="edge"
            startSlot={<Tile icon={BagIcon} tone="cobalt" />}
            title="Orders"
          />
          <ListRow
            endSlot={
              <Switch
                accessibilityLabel="Right to left"
                checked={isRightToLeft()}
                onCheckedChange={(checked) => setExplaining(!setRightToLeft(checked))}
              />
            }
            separator="edge"
            startSlot={<Tile icon={MoveIcon} tone="royal" />}
            title="Right to left"
          />
          <ListRow
            onPress={() => open('/screens')}
            separator="edge"
            startSlot={<Tile icon={GridIcon} tone="meadow" />}
            title="All screens"
          />
          <ListRow
            onPress={() => setResetting(true)}
            separator={user ? 'edge' : undefined}
            startSlot={<Tile icon={TrashIcon} tone="coral" />}
            title="Reset the demo"
          />
          {user ? (
            <ListRow
              onPress={() => {
                signOut();
                router.dismissTo('/');
              }}
              startSlot={<Tile icon={UserIcon} tone="carrot" />}
              title="Sign out"
            />
          ) : null}
        </View>
      </ScrollView>

      <Sheet accessibilityLabel="Reset the demo" onOpenChange={setResetting} open={resetting}>
        <View className="gap-6">
          <View className="gap-2">
            <Text variant="title">Reset the demo?</Text>
            <Text className="text-muted-foreground">
              Orders, messages, posts and everything else go back to how they were at the start. You
              stay signed in.
            </Text>
          </View>
          <View className="gap-3">
            <Button
              onPress={() => {
                resetDatabase();
                setResetting(false);
              }}
            >
              Reset
            </Button>
            <Button onPress={() => setResetting(false)} variant="ghost">
              Cancel
            </Button>
          </View>
        </View>
      </Sheet>

      <Sheet accessibilityLabel="Not in Expo Go" onOpenChange={setExplaining} open={explaining}>
        <View className="gap-6">
          <View className="gap-2">
            <Text variant="title">Not in Expo Go</Text>
            <Text className="text-muted-foreground">
              Expo Go sets the direction when the app starts. To see it the other way round, stop
              the server and run “bun run start:rtl”, or “bun run start” to go back.
            </Text>
          </View>
          <Button onPress={() => setExplaining(false)} variant="secondary">
            OK
          </Button>
        </View>
      </Sheet>
    </TabScreen>
  );
}
