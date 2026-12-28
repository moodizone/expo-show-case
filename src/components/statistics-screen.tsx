import { type Href, router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Button } from '@/components/ui/button';
import { type ChipOption, Chips } from '@/components/ui/chips';
import { Sheet } from '@/components/ui/sheet';
import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { type Exercise, logExercise } from '@/db/actions';

type Topic = 'overview' | 'activity' | 'steps' | 'food' | 'balance' | 'nutrition';

const TOPICS: ChipOption<Topic>[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity' },
  { value: 'steps', label: 'Steps' },
  { value: 'food', label: 'Food' },
  { value: 'balance', label: 'Balance' },
  { value: 'nutrition', label: 'Nutrition' },
];

const PAGES: Record<Topic, Href> = {
  overview: '/statistics',
  activity: '/statistics/activity',
  steps: '/statistics/steps',
  food: '/statistics/food',
  balance: '/statistics/balance',
  nutrition: '/statistics/nutrition',
};

/** The pages with charts. The design leaves the space above the title empty; here it has the links. */
export function StatisticsScreen({
  children,
  title = 'Statistics',
  topic,
}: {
  children: ReactNode;
  /** Pass null for a page without a title. */
  title?: string | null;
  topic: Topic;
}) {
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen tab="home" variant="circle">
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View>
          <Chips
            accessibilityLabel="Topic"
            contentContainerClassName="px-7 pt-3 pb-4"
            // Replaces this page, so Back leaves the statistics in one step.
            onValueChange={(value) => router.replace(PAGES[value])}
            options={TOPICS}
            value={topic}
          />
        </View>
        {title ? (
          <Text className="px-[31px] pb-4" variant="display">
            {title}
          </Text>
        ) : null}
        <View className="gap-[19px] px-7">{children}</View>
      </ScrollView>
    </TabScreen>
  );
}

const EXERCISES: ChipOption<Exercise>[] = [
  { value: 'walking', label: 'Walking', icon: '🚶' },
  { value: 'running', label: 'Running', icon: '🏃' },
  { value: 'cycling', label: 'Cycling', icon: '🚴' },
];

/** A button that opens a sheet to add exercise to today. The charts change right away. */
export function LogExercise() {
  const [open, setOpen] = useState(false);
  const [exercise, setExercise] = useState<Exercise>('walking');
  const [minutes, setMinutes] = useState(30);

  return (
    <>
      <Button onPress={() => setOpen(true)} variant="secondary">
        Add exercise
      </Button>
      <Sheet accessibilityLabel="Add exercise" onOpenChange={setOpen} open={open}>
        <View className="gap-6">
          <Text variant="title">What did you do today?</Text>
          <Chips
            accessibilityLabel="Exercise"
            onValueChange={setExercise}
            options={EXERCISES}
            value={exercise}
          />
          <Stepper
            className="self-center"
            decreaseLabel="5 minutes less"
            formatValue={(value) => `${value} min`}
            increaseLabel="5 minutes more"
            max={240}
            min={5}
            onValueChange={setMinutes}
            step={5}
            value={minutes}
          />
          <Button
            onPress={() => {
              logExercise(exercise, minutes);
              setOpen(false);
            }}
          >
            Add to today
          </Button>
        </View>
      </Sheet>
    </>
  );
}
