import { ChartCard } from '@/components/charts/chart-card';
import { Legend } from '@/components/charts/legend';
import { PyramidChart } from '@/components/charts/pyramid-chart';
import { RangeBars } from '@/components/charts/range-bars';
import { StatisticsScreen } from '@/components/statistics-screen';
import { useTable } from '@/db/database';
import { FOOD_GROUPS } from '@/db/seed';
import type { FoodGroup } from '@/db/types';
import { addDays, dayKey, relativeDay } from '@/lib/dates';
import { energyByGroup, energyOn, lastDays, shares } from '@/lib/health';

export default function Nutrition() {
  const activity = useTable('activity');
  const meals = useTable('meals');
  const today = dayKey();
  // Smallest on top, because the layers get wider.
  const groups = (
    Object.entries(energyByGroup(meals, addDays(today, -6))) as [FoodGroup, number][]
  ).sort(([, a], [, b]) => a - b);
  const percents = shares(groups.map(([, energy]) => energy));

  return (
    <StatisticsScreen topic="nutrition">
      <ChartCard bleed title="Used and eaten">
        <RangeBars
          className="ps-6"
          data={lastDays(activity, 10, today).map(({ burned, date }) => ({
            from: burned,
            to: energyOn(meals, date),
            label: relativeDay(date, today),
          }))}
        />
        <Legend
          className="px-6 pb-6"
          items={[
            { label: 'Ate more', color: '--color-chart-1' },
            { label: 'Used more', color: '--color-chart-3' },
          ]}
          variant="inline"
        />
      </ChartCard>
      <ChartCard title="What you ate this week">
        <PyramidChart
          data={groups.map(([group], i) => ({
            label: FOOD_GROUPS[group].label,
            value: `${percents[i]}%`,
            icon: FOOD_GROUPS[group].emoji,
          }))}
        />
      </ChartCard>
    </StatisticsScreen>
  );
}
