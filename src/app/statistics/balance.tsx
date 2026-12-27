import { Bars } from '@/components/charts/bars';
import { ChartCard } from '@/components/charts/chart-card';
import { DivergingBars } from '@/components/charts/diverging-bars';
import { Legend } from '@/components/charts/legend';
import { LogExercise, StatisticsScreen } from '@/components/statistics-screen';
import { useTable } from '@/db/database';
import { dayKey, fromDayKey, shortWeekday } from '@/lib/dates';
import { lastDays, sum } from '@/lib/health';

const SLEEP_GOAL = 9;

export default function Balance() {
  const activity = useTable('activity');
  const today = dayKey();
  const nights = lastDays(activity, 19, today);
  const days = lastDays(activity, 21, today);
  const average = sum(nights.map(({ sleep }) => sleep)) / Math.max(nights.length, 1);

  return (
    <StatisticsScreen topic="balance">
      <ChartCard title={`Sleep, ${average.toFixed(1)} hours a night`}>
        <Bars
          data={nights.map(({ date, sleep }, i) => ({
            value: sleep,
            track: SLEEP_GOAL,
            label: i % 6 === 0 ? String(fromDayKey(date).getDate()) : undefined,
          }))}
          max={SLEEP_GOAL}
        />
      </ChartCard>
      <ChartCard title="Calm and hard exercise">
        <DivergingBars
          // The last seven days have colours, the ones before are only there to compare.
          data={days.map(({ cycling, date, running, walking }, i) => ({
            up: walking,
            down: running + cycling,
            label: shortWeekday(date),
            muted: i < days.length - 7,
          }))}
          names={{ up: 'calm', down: 'hard' }}
        />
        <Legend
          className="mt-5"
          items={[
            { label: 'Walking', color: '--color-chart-1' },
            { label: 'Running and cycling', color: '--color-chart-3' },
          ]}
          variant="inline"
        />
      </ChartCard>
      <LogExercise />
    </StatisticsScreen>
  );
}
