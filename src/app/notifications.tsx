import { type Href, router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { BagIcon, CalendarIcon, FlameIcon, HeartIcon, MessageIcon } from '@/components/app-icons';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { IconTile } from '@/components/ui/icon-tile';
import { ListRow } from '@/components/ui/list-row';
import { Text } from '@/components/ui/text';
import { markAllNotificationsRead, markNotificationRead } from '@/db/actions';
import { useTable } from '@/db/database';
import { shortTime } from '@/lib/dates';

const KINDS = {
  order: { icon: BagIcon, tone: 'sunglow' },
  message: { icon: MessageIcon, tone: 'meadow' },
  event: { icon: CalendarIcon, tone: 'cobalt' },
  like: { icon: HeartIcon, tone: 'coral' },
  goal: { icon: FlameIcon, tone: 'carrot' },
} as const;

export default function Notifications() {
  const notifications = useTable('notifications');
  const tabBarSpace = useTabBarSpace();
  const unread = notifications.filter(({ read }) => !read).length;

  return (
    <TabScreen tab="notifications" tabs={['likes', 'home', 'contacts', 'notifications']}>
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <Text className="px-[31px] pt-[50px] pb-5 text-[34px]" variant="display">
          Notifications
        </Text>
        {notifications.length > 0 ? (
          <View className="bg-card">
            {notifications.map(({ createdAt, href, id, kind, read, text, title }, i) => (
              <ListRow
                accessibilityLabel={[title, text, shortTime(createdAt), !read && 'new']
                  .filter(Boolean)
                  .join(', ')}
                description={`${text}\n${shortTime(createdAt)}`}
                endSlot={read ? null : <View className="h-2.5 w-2.5 rounded-full bg-primary" />}
                key={id}
                onPress={() => {
                  markNotificationRead(id);
                  if (href) router.push(href as Href);
                }}
                separator={i < notifications.length - 1 ? 'title' : undefined}
                startSlot={<IconTile {...KINDS[kind]} />}
                title={title}
              />
            ))}
          </View>
        ) : (
          <EmptyState
            description="News about your orders, messages and goals shows up here."
            image="🔔"
            title="Nothing new"
          />
        )}
        {unread > 0 ? (
          <Button className="mx-7 mt-6" onPress={markAllNotificationsRead} variant="secondary">
            Mark all as read
          </Button>
        ) : null}
      </ScrollView>
    </TabScreen>
  );
}
