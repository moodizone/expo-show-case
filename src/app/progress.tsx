import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Legend } from '@/components/charts/legend';
import { RingProgress } from '@/components/charts/ring-progress';
import { goBack } from '@/components/screen';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/ui/header';
import { ProgressTile } from '@/components/ui/progress-tile';
import { SelectRow } from '@/components/ui/select-row';
import { Text } from '@/components/ui/text';
import { doHabit } from '@/db/actions';
import { useTable } from '@/db/database';
import type { Habit } from '@/db/types';
import { formatPrice } from '@/lib/store';

const percent = ({ done, goal }: Habit) => Math.min((done / goal) * 100, 100);

export default function Progress() {
  const habits = useTable('habits');
  const [opened, setOpened] = useState<string | null>(null);
  const tabBarSpace = useTabBarSpace();
  const rings = habits.slice(0, 3).map((habit, i) => ({
    label: habit.title,
    value: percent(habit),
    color: `--color-chart-${i + 1}` as const,
  }));

  return (
    <TabScreen
      backgroundClassName="bg-sunglow-300 from-sunglow-300 to-sunglow-300"
      tab="home"
      variant="circle"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Header onBack={goBack} tone="white" />
        {/* White in both themes, as in the design, so the text and the rings are always dark on it. */}
        <View className="mx-7 mt-2 mb-6 flex-row items-center gap-6 rounded-card bg-white p-6">
          <RingProgress data={rings} trackColor="#e4e9f3" />
          <View className="flex-1 gap-3.5">
            <Text className="text-lg text-picture-foreground" variant="title">
              This month
            </Text>
            <Legend
              items={rings.map(({ color, label }) => ({ color, label }))}
              labelClassName="text-picture-muted"
            />
          </View>
        </View>
        <View
          className="grow gap-[19px] rounded-ss-[38px] bg-background px-7 pt-6"
          style={{ paddingBottom: tabBarSpace }}
        >
          <View className="mb-3 flex-row justify-between">
            {habits.map((habit) => (
              <ProgressTile
                color={habit.color}
                key={habit.id}
                label={habit.title}
                value={percent(habit)}
              >
                {habit.emoji}
              </ProgressTile>
            ))}
          </View>
          {habits.map((habit) => (
            <View key={habit.id}>
              <SelectRow
                expanded={opened === habit.id}
                label={habit.title}
                onPress={() => setOpened(opened === habit.id ? null : habit.id)}
                startSlot={
                  <ProgressTile color={habit.color} value={percent(habit)}>
                    {habit.emoji}
                  </ProgressTile>
                }
                value={formatPrice(habit.spent)}
              />
              {opened === habit.id ? (
                <View className="gap-3 px-1 pt-3 pb-2">
                  <Text className="text-muted-foreground">
                    {`${habit.done} of ${habit.goal} times this month, ${formatPrice(habit.cost)} each.`}
                  </Text>
                  <Button onPress={() => doHabit(habit.id)} size="sm" variant="secondary">
                    I did it again
                  </Button>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      </ScrollView>
    </TabScreen>
  );
}
