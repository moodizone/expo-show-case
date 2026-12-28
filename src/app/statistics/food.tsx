import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Bars } from '@/components/charts/bars';
import { ChartCard } from '@/components/charts/chart-card';
import { DonutChart } from '@/components/charts/donut-chart';
import { Legend } from '@/components/charts/legend';
import { StatisticsScreen } from '@/components/statistics-screen';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { UploadCard } from '@/components/ui/upload-card';
import { logMeal } from '@/db/actions';
import { useTable } from '@/db/database';
import { FOODS } from '@/db/seed';
import { addDays, dayKey, longDate } from '@/lib/dates';
import { energyByGroup, energyOn, FOOD_GOAL } from '@/lib/health';

/** The days of this month that have a number under their bar. */
const NAMED = [1, 7, 14, 21, 28];

export default function Food() {
  const meals = useTable('meals');
  const [choosing, setChoosing] = useState(false);
  const today = dayKey();
  const groups = energyByGroup(meals, addDays(today, -6));
  const parts = [
    {
      label: 'Greens and fruit',
      value: groups.vegetables + groups.fruit,
      color: '--color-chart-2',
    },
    { label: 'Protein', value: groups.protein + groups.dairy, color: '--color-chart-3' },
    { label: 'Grains', value: groups.grains, color: '--color-chart-1' },
  ];
  const month = Array.from({ length: 31 }, (_, i) => addDays(`${today.slice(0, 7)}-01`, i)).filter(
    (date) => date.startsWith(today.slice(0, 7)),
  );

  return (
    <StatisticsScreen title={null} topic="food">
      <ChartCard
        layout="side"
        legend={<Legend items={parts.map(({ color, label }) => ({ color, label }))} />}
        title="This week"
      >
        {/* What is left of the ring is what is left of the goal. */}
        <DonutChart data={parts} total={FOOD_GOAL * 7}>
          <Text className="text-3xl">🥗</Text>
        </DonutChart>
      </ChartCard>
      <UploadCard
        accessibilityLabel="Add a meal"
        description="Add what you ate today, and the charts on this page change with it."
        onPress={() => setChoosing(true)}
        title="Add a meal"
      />
      <ChartCard title={`Energy since ${longDate(month[0] ?? today)}`}>
        <Bars
          data={month.map((date, i) => ({
            value: energyOn(meals, date),
            track: date <= today ? FOOD_GOAL : FOOD_GOAL / 8,
            label: NAMED.includes(i + 1) ? String(i + 1) : undefined,
          }))}
        />
      </ChartCard>

      <Sheet accessibilityLabel="Add a meal" onOpenChange={setChoosing} open={choosing}>
        <View className="gap-4">
          <Text variant="title">What did you eat?</Text>
          <ScrollView className="max-h-96">
            {FOODS.map((food) => (
              <Pressable
                accessibilityLabel={`${food.name}, ${food.energy} kilocalories`}
                accessibilityRole="button"
                className="min-h-14 flex-row items-center gap-4 active:opacity-60"
                key={food.name}
                onPress={() => {
                  logMeal(food);
                  setChoosing(false);
                }}
              >
                <Text className="text-2xl">{food.emoji}</Text>
                <Text className="flex-1">{food.name}</Text>
                <Text className="text-muted-foreground" variant="small">
                  {food.energy} kcal
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Sheet>
    </StatisticsScreen>
  );
}
