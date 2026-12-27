import { View } from 'react-native';

import { GiftIcon } from '@/components/app-icons';
import { ChartCard } from '@/components/charts/chart-card';
import { Gauge } from '@/components/charts/gauge';
import { Heatmap } from '@/components/charts/heatmap';
import { Legend } from '@/components/charts/legend';
import { LineChart } from '@/components/charts/line-chart';
import { LogExercise, StatisticsScreen } from '@/components/statistics-screen';
import { PromoCard } from '@/components/ui/promo-card';
import { Text } from '@/components/ui/text';
import { useTable } from '@/db/database';
import { ACTIVITY_DAYS } from '@/db/seed';
import { dayKey, shortWeekday } from '@/lib/dates';
import { activeMinutes, lastDays, sum, WEEKLY_GOAL } from '@/lib/health';

export default function Overview() {
  const activity = useTable('activity');
  const today = dayKey();
  const week = lastDays(activity, 7, today);
  const minutes = sum(week.map(activeMinutes));
  const goal = Math.round((minutes / WEEKLY_GOAL) * 100);
  const weekBefore = sum(lastDays(activity, 14, today).map(activeMinutes)) - minutes;
  const before = Math.round((weekBefore / WEEKLY_GOAL) * 100);

  return (
    <StatisticsScreen title={null} topic="overview">
      <PromoCard
        align="center"
        description={
          goal >= 100
            ? 'You reached your goal for this week. Time for something nice!'
            : 'It looks like you are on track. Please continue to follow your daily plan'
        }
        icon={GiftIcon}
        shapes
        title="Weekly progress"
        tone="sunglow"
      />
      {/* Runs off the end of the screen, as in the design. */}
      <View className="-me-7 -ms-7 mt-3 gap-[19px] rounded-ss-[38px] bg-card/60 px-7 pt-7 pb-7">
        <Text className="ms-[3px] text-[32px]" variant="display">
          Last seven days
        </Text>
        <ChartCard
          bleed
          legend={
            <Legend
              items={[
                { label: 'Walking', color: '--color-chart-3' },
                { label: 'Cycling', color: '--color-chart-2' },
              ]}
              variant="inline"
            />
          }
          title="Minutes"
        >
          <LineChart
            defaultSelected={{ series: 0, index: 2 }}
            formatValue={(value) => `${value} min`}
            height={110}
            labels={week.map(({ date }) => shortWeekday(date))}
            series={[
              {
                label: 'Walking',
                data: week.map(({ walking }) => walking),
                color: '--color-chart-3',
              },
              {
                label: 'Cycling',
                data: week.map(({ cycling }) => cycling),
                color: '--color-chart-2',
              },
            ]}
          />
        </ChartCard>
        <ChartCard
          layout="side"
          legend={
            <Legend
              items={[
                { label: `${minutes} of ${WEEKLY_GOAL} min`, color: '--color-chart-2' },
                { label: `${weekBefore} min before`, color: '--color-chart-3' },
              ]}
            />
          }
          title="Weekly goal"
        >
          <Gauge label="Weekly goal" target={before} value={goal}>
            <Text className="font-bold text-sm">{`${goal}%`}</Text>
          </Gauge>
        </ChartCard>
        <ChartCard title={`The last ${ACTIVITY_DAYS / 7} weeks`}>
          <Heatmap data={lastDays(activity, ACTIVITY_DAYS, today).map(activeMinutes)} />
        </ChartCard>
        <LogExercise />
      </View>
    </StatisticsScreen>
  );
}
