import { type Href, router } from 'expo-router';
import { View } from 'react-native';

import { Page } from '@/components/page';
import { ListRow } from '@/components/ui/list-row';
import { Text } from '@/components/ui/text';

const GROUPS: { title: string; screens: [title: string, href: Href][] }[] = [
  {
    title: 'Start',
    screens: [
      ['Onboarding', '/onboarding'],
      ['Sign in', '/sign-in'],
      ['Sign up: name', '/sign-up'],
      ['Sign up: password', '/sign-up/password'],
      ['Sign up: phone and code', '/sign-up/phone'],
      ['Sign up: Face ID', '/sign-up/face-id'],
      ['Home', '/'],
      ['Side menu', '/menu'],
    ],
  },
  {
    title: 'Feed',
    screens: [
      ['Feed', '/feed'],
      ['Map', '/feed/map'],
      ['Posts', '/feed/posts'],
      ['Write a post', '/feed/new-post'],
      ['Gallery', '/feed/gallery'],
      ['Full-screen cards', '/feed/cards'],
      ['Courses', '/feed/courses'],
      ['Reading list', '/reading'],
      ['Article', '/reading/mornings'],
      ['Bookmarks', '/bookmarks'],
    ],
  },
  {
    title: 'Statistics',
    screens: [
      ['Overview', '/statistics'],
      ['Activity', '/statistics/activity'],
      ['Steps', '/statistics/steps'],
      ['Food', '/statistics/food'],
      ['Balance', '/statistics/balance'],
      ['Nutrition', '/statistics/nutrition'],
      ['Habits', '/progress'],
    ],
  },
  {
    title: 'Store',
    screens: [
      ['Store', '/store'],
      ['All products', '/store/gallery'],
      ['Cart', '/store/cart'],
      ['Checkout', '/checkout'],
      ['Orders', '/orders'],
      ['One order', '/orders/1042'],
      ['Payment cards', '/payment'],
      ['Addresses', '/addresses'],
    ],
  },
  {
    title: 'People and time',
    screens: [
      ['Contacts', '/contacts'],
      ['Chat', '/chat/1'],
      ['Calendar', '/calendar'],
      ['Invitations', '/invitations'],
      ['Recordings', '/recordings'],
      ['Audio editing', '/recordings/idea'],
    ],
  },
  {
    title: 'You',
    screens: [
      ['Settings', '/settings'],
      ['Profile', '/profile'],
      ['Notifications', '/notifications'],
      ['Rate us', '/rate'],
    ],
  },
];

/** For people who look at the code or the design: opens any screen without going through the app. */
export default function Screens() {
  return (
    <Page padded={false} title="All screens">
      {GROUPS.map(({ screens, title }) => (
        <View className="mb-7" key={title}>
          <Text accessibilityRole="header" className="px-7 pb-2 text-muted-foreground">
            {title}
          </Text>
          <View className="bg-card">
            {screens.map(([name, href], i) => (
              <ListRow
                key={name}
                onPress={() => router.push(href)}
                separator={i < screens.length - 1 ? 'edge' : undefined}
                title={name}
              />
            ))}
          </View>
        </View>
      ))}
    </Page>
  );
}
