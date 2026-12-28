import { useState } from 'react';

import { ChartCard } from '@/components/charts/chart-card';
import { Legend } from '@/components/charts/legend';
import { LineChart } from '@/components/charts/line-chart';
import { StackedBars } from '@/components/charts/stacked-bars';
import { LogExercise, StatisticsScreen } from '@/components/statistics-screen';
import { Text } from '@/components/ui/text';
import { useTable } from '@/db/database';
import { dayKey, fromDayKey, relativeDay, shortWeekday } from '@/lib/dates';
import { lastDays } from '@/lib/health';

export default function Activity() {
  const week = lastDays(useTable('activity'), 7, dayKey());
  const [index, setIndex] = useState<number>();
  const day = index === undefined ? undefined : week[index];

  return (
    <StatisticsScreen topic="activity">
      <ChartCard>
        <StackedBars
          data={week.map(({ date, running, walking }) => ({
            label: String(fromDayKey(date).getDate()),
            detail: shortWeekday(date),
            values: [walking, running],
          }))}
          names={['Walking', 'Running']}
          onSelect={(chosen) => setIndex(chosen === index ? undefined : chosen)}
          selectedIndex={index}
        />
        <Legend
          className="mt-6"
          items={[
            {
              label: 'Walking',
              value: day && `${day.walking} min`,
              color: '--color-chart-1',
            },
            {
              label: 'Running',
              value: day && `${day.running} min`,
              color: '--color-chart-3',
            },
          ]}
        />
        <Text className="mt-3 text-muted-foreground" variant="caption">
          {day ? relativeDay(day.date) : 'Touch a day to see its minutes.'}
        </Text>
      </ChartCard>
      <ChartCard bleed title="Steps">
        <LineChart
          area
          className="ps-6"
          defaultSelected={{ series: 0, index: 2 }}
          grid
          labels={week.map(({ date }) => shortWeekday(date))}
          series={[{ label: 'Steps', data: week.map(({ steps }) => steps) }]}
        />
      </ChartCard>
      <LogExercise />
    </StatisticsScreen>
  );
}
