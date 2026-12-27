import type { ActivityDay, FoodGroup, Meal } from '@/db/types';
import { addDays, type DayKey } from '@/lib/dates';

export const WEEKLY_GOAL = 600;
/** Kilocalories a day. */
export const FOOD_GOAL = 2000;

export const activeMinutes = ({ cycling, running, walking }: ActivityDay) =>
  walking + running + cycling;

/** The last `count` days up to and including `today`, oldest first. */
export function lastDays(days: ActivityDay[], count: number, today: DayKey) {
  const first = addDays(today, 1 - count);
  return days.filter(({ date }) => date >= first && date <= today);
}

export const sum = (numbers: number[]) => numbers.reduce((total, number) => total + number, 0);

/** How much higher or lower, in whole percents. 0 when there is nothing to compare with. */
export function percentChange(now: number, before: number) {
  return before > 0 ? Math.round(((now - before) / before) * 100) : 0;
}

export const energyOn = (meals: Meal[], date: DayKey) =>
  sum(meals.filter((meal) => meal.date === date).map(({ energy }) => energy));

/** Kilocalories by food group, for meals from `first` on. */
export function energyByGroup(meals: Meal[], first: DayKey) {
  const groups: Record<FoodGroup, number> = {
    vegetables: 0,
    grains: 0,
    fruit: 0,
    protein: 0,
    dairy: 0,
  };
  for (const { date, energy, group } of meals) if (date >= first) groups[group] += energy;
  return groups;
}

/** Whole percents that add up to exactly 100. The largest rounding errors are corrected first. */
export function shares(values: number[]) {
  const total = sum(values);
  if (total <= 0) return values.map(() => 0);

  const exact = values.map((value) => (value / total) * 100);
  const result = exact.map(Math.floor);
  const byRest = exact
    .map((value, i) => ({ i, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest);
  for (const { i } of byRest.slice(0, 100 - sum(result))) result[i] = (result[i] ?? 0) + 1;
  return result;
}
