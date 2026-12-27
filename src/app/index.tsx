import { type Href, Redirect, router } from 'expo-router';
import type { ComponentType } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import {
  type AppIconProps,
  BagIcon,
  BookIcon,
  CalendarIcon,
  ChartIcon,
  FlameIcon,
  GridIcon,
  HeartIcon,
  StarIcon,
  WaveIcon,
} from '@/components/app-icons';
import { Legend } from '@/components/charts/legend';
import { RingProgress } from '@/components/charts/ring-progress';
import { Scene, type SceneName } from '@/components/scene';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Avatar } from '@/components/ui/avatar';
import { HeroCard } from '@/components/ui/hero-card';
import { IconButton } from '@/components/ui/icon-button';
import { IconTile } from '@/components/ui/icon-tile';
import { ListRow } from '@/components/ui/list-row';
import { Text } from '@/components/ui/text';
import { useTable } from '@/db/database';
import { addDays, dayKey, longDate, weekday } from '@/lib/dates';
import { eventsAfter, eventTime } from '@/lib/events';
import { activeMinutes, energyOn, FOOD_GOAL } from '@/lib/health';
import type { Tone } from '@/lib/tones';

const LINKS: { label: string; icon: ComponentType<AppIconProps>; tone: Tone; href: Href }[] = [
  { label: 'Feed', icon: FlameIcon, tone: 'coral', href: '/feed' },
  { label: 'Store', icon: BagIcon, tone: 'sunglow', href: '/store' },
  { label: 'Statistics', icon: ChartIcon, tone: 'meadow', href: '/statistics' },
  { label: 'Calendar', icon: CalendarIcon, tone: 'cobalt', href: '/calendar' },
  { label: 'Habits', icon: HeartIcon, tone: 'royal', href: '/progress' },
  { label: 'Courses', icon: StarIcon, tone: 'carrot', href: '/feed/courses' },
  { label: 'Recordings', icon: WaveIcon, tone: 'coral', href: '/recordings' },
  { label: 'Reading', icon: BookIcon, tone: 'meadow', href: '/reading' },
];

const STORIES: { title: string; scene: SceneName; href: Href }[] = [
  { title: 'Places near you', scene: 'terraces', href: '/feed/map' },
  { title: 'What friends say', scene: 'coast', href: '/feed/posts' },
  { title: 'Trips to dream of', scene: 'canyon', href: '/feed/cards' },
];

/** Decides where the app starts. Every other screen can also be opened directly, by its address. */
export default function Index() {
  const { onboarded } = useTable('settings');
  const user = useTable('user');

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!user) return <Redirect href="/sign-in" />;
  return <Home />;
}

/** Not in the design, which has no first page: it joins the other screens into one app. */
function Home() {
  const user = useTable('user');
  const day = useTable('activity').at(-1);
  const meals = useTable('meals');
  const today = dayKey();
  const [next] = eventsAfter(useTable('events'), addDays(today, -1));
  const tabBarSpace = useTabBarSpace();

  const minutes = day ? activeMinutes(day) : 0;
  const energy = energyOn(meals, today);
  const rings = [
    { label: `${minutes} of 90 minutes`, value: (minutes / 90) * 100 },
    { label: `${day?.steps ?? 0} of 8000 steps`, value: ((day?.steps ?? 0) / 8000) * 100 },
    { label: `${energy} of ${FOOD_GOAL} kcal`, value: (energy / FOOD_GOAL) * 100 },
  ].map((ring, i) => ({
    ...ring,
    value: Math.min(ring.value, 100),
    color: `--color-chart-${i + 1}` as const,
  }));

  return (
    <TabScreen tab="home" tabs={['likes', 'home', 'contacts', 'notifications']} variant="circle">
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View className="flex-row items-center justify-between px-7 pt-5">
          <IconButton
            accessibilityLabel="Menu"
            icon={GridIcon}
            onPress={() => router.push('/menu')}
          />
          <Pressable
            accessibilityLabel="Your profile"
            accessibilityRole="button"
            className="active:opacity-70"
            onPress={() => router.push('/profile')}
          >
            <Avatar alt="" className="h-12 w-12" fallback={user?.emoji} tone={user?.tone} />
          </Pressable>
        </View>
        <View className="px-7 pt-6 pb-6">
          <Text variant="display">{`Hello, ${user?.name.split(' ')[0]}`}</Text>
          <Text className="mt-1" variant="subtitle">
            {`${weekday(today)}, ${longDate(today)}`}
          </Text>
        </View>

        <View className="gap-[19px] px-7">
          <Pressable
            accessibilityLabel={`Today: ${rings.map(({ label }) => label).join(', ')}`}
            accessibilityRole="button"
            className="flex-row items-center gap-5 rounded-card bg-card p-6 shadow-card active:opacity-80"
            onPress={() => router.push('/statistics')}
          >
            <RingProgress data={rings} />
            <View className="flex-1 gap-3">
              <Text variant="title">Today</Text>
              <Legend items={rings.map(({ color, label }) => ({ color, label }))} />
            </View>
          </Pressable>

          <View className="flex-row flex-wrap">
            {LINKS.map(({ href, icon, label, tone }) => (
              <Pressable
                accessibilityRole="link"
                className="w-1/4 items-center gap-2 py-2.5 active:opacity-60"
                key={label}
                onPress={() => router.push(href)}
              >
                <IconTile className="h-14 w-14 rounded-tile" icon={icon} tone={tone} />
                <Text numberOfLines={1} variant="small">
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>

          {next ? (
            <View className="overflow-hidden rounded-card bg-card">
              <ListRow
                description={eventTime(next, today)}
                onPress={() => router.push('/calendar')}
                startSlot={
                  <View className="h-10 justify-center">
                    <IconTile icon={CalendarIcon} size="sm" tone={next.tone} variant="solid" />
                  </View>
                }
                title={next.title}
              />
            </View>
          ) : null}
        </View>

        <ScrollView
          contentContainerClassName="gap-[19px] px-7 py-6"
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {STORIES.map(({ href, scene, title }) => (
            <HeroCard
              image={<Scene name={scene} />}
              key={scene}
              onPress={() => router.push(href)}
              size="sm"
              title={title}
            />
          ))}
        </ScrollView>
      </ScrollView>
    </TabScreen>
  );
}
