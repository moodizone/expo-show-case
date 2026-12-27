import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { CardIcon, GearIcon } from '@/components/app-icons';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { ActionCard } from '@/components/ui/action-card';
import { PauseIcon } from '@/components/ui/icons';
import { MediaRow } from '@/components/ui/media-row';
import { Text } from '@/components/ui/text';
import type { Tone } from '@/lib/tones';

const COURSES = [
  {
    id: 'what',
    label: 'Introduction',
    title: 'What is it?',
    minutes: 20,
    icon: CardIcon,
    tone: 'meadow',
  },
  {
    id: 'how',
    label: 'Setting up',
    title: 'How to start?',
    minutes: 35,
    icon: GearIcon,
    tone: 'coral',
  },
] as const;

const LESSONS: { id: string; title: string; minutes: number; emoji: string; tone: Tone }[] = [
  { id: 'breathe', title: 'Breathe slowly', minutes: 20, emoji: '🐨', tone: 'meadow' },
  { id: 'stretch', title: 'Morning stretch', minutes: 10, emoji: '🐥', tone: 'sunglow' },
  { id: 'sleep', title: 'Better sleep', minutes: 25, emoji: '🐰', tone: 'coral' },
  { id: 'focus', title: 'Stay focused', minutes: 15, emoji: '🐳', tone: 'cobalt' },
];

/** Percent already played, for the lessons that were started earlier. */
const STARTED: Record<string, number> = { breathe: 75, stretch: 75, sleep: 40 };

export default function Courses() {
  const [playing, setPlaying] = useState<string | null>(null);
  const [played, setPlayed] = useState(STARTED);
  const tabBarSpace = useTabBarSpace();

  // There is no sound: a lesson that plays only moves on by 1% every second.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setPlayed((current) => ({
          ...current,
          [playing]: Math.min((current[playing] ?? 0) + 1, 100),
        })),
      1000,
    );
    return () => clearInterval(timer);
  }, [playing]);

  const play = (id: string) => setPlaying(playing === id ? null : id);

  return (
    <TabScreen tab="home" variant="circle">
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View className="gap-[19px] px-7 pt-[50px]">
          <Text className="ms-[3px]" variant="display">
            Courses
          </Text>
          <View className="flex-row gap-[19px]">
            {COURSES.map(({ icon, id, label, minutes, title, tone }) => (
              <ActionCard
                actionIcon={playing === id ? PauseIcon : undefined}
                actionLabel={playing === id ? 'Pause' : 'Start'}
                className="flex-1"
                description={`${minutes} min`}
                icon={icon}
                key={id}
                label={label}
                onPress={() => play(id)}
                title={title}
                tone={tone}
              />
            ))}
          </View>
          {LESSONS.map(({ emoji, id, minutes, title, tone }) => (
            <MediaRow
              description={`${minutes} min`}
              image={emoji}
              key={id}
              onPress={() => play(id)}
              playing={playing === id}
              progress={played[id] ?? 0}
              title={title}
              tone={tone}
            />
          ))}
        </View>
      </ScrollView>
    </TabScreen>
  );
}
