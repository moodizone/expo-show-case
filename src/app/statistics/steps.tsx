import { DownIcon, UpIcon } from '@/components/app-icons';
import { ChartCard } from '@/components/charts/chart-card';
import { Legend } from '@/components/charts/legend';
import { ProgressStat } from '@/components/charts/progress-stat';
import { RangeBars } from '@/components/charts/range-bars';
import { LogExercise, StatisticsScreen } from '@/components/statistics-screen';
import { useTable } from '@/db/database';
import { dayKey, relativeDay } from '@/lib/dates';
import { lastDays, percentChange, sum } from '@/lib/health';

const DAILY_GOAL = 8000;

export default function Steps() {
  const activity = useTable('activity');
  const today = dayKey();
  const days = lastDays(activity, 11, today);
  const [week, twoWeeks] = [7, 14].map((count) =>
    sum(lastDays(activity, count, today).map(({ steps }) => steps)),
  ) as [number, number];
  const change = percentChange(week, twoWeeks - week);
  const goal = Math.round((week / (DAILY_GOAL * 7)) * 100);

  return (
    <StatisticsScreen topic="steps">
      <ChartCard bleed title="From day to day">
        <RangeBars
          className="ps-6"
          // Each bar goes from the steps of the day before to the steps of that day.
          data={days.slice(1).map(({ date, steps }, i) => ({
            from: days[i]?.steps ?? 0,
            to: steps,
            label: relativeDay(date, today),
          }))}
        />
        <Legend
          className="px-6 pb-6"
          items={[
            { label: 'More than the day before', color: '--color-chart-1' },
            { label: 'Fewer', color: '--color-chart-3' },
          ]}
          variant="inline"
        />
      </ChartCard>
      <ProgressStat
        icon={change < 0 ? DownIcon : UpIcon}
        title={change < 0 ? 'Fewer than last week' : 'More than last week'}
        tone={change < 0 ? 'coral' : 'meadow'}
        value={Math.abs(change)}
      />
      <ProgressStat icon={UpIcon} title="Of your weekly goal" tone="sunglow" value={goal} />
      <LogExercise />
    </StatisticsScreen>
  );
}
