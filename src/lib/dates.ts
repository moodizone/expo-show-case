import { type DayKey, toDayKey } from '@/lib/calendar-dates';

export type { DayKey };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const two = (number: number) => String(number).padStart(2, '0');

/** Today, or the day of a date, on the phone's own clock. */
export const dayKey = (date = new Date()): DayKey => toDayKey(date);

export function fromDayKey(key: DayKey) {
  const [year = 0, month = 1, day = 1] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key: DayKey, count: number): DayKey {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + count);
  return dayKey(date);
}

/** "Mon" */
export const shortWeekday = (key: DayKey) => weekday(key).slice(0, 3);
export const weekday = (key: DayKey) => WEEKDAYS[fromDayKey(key).getDay()] ?? '';

/** "20 April" */
export function longDate(key: DayKey) {
  const date = fromDayKey(key);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** "Today", "Tomorrow", "Yesterday", or "Mon 20 April" */
export function relativeDay(key: DayKey, today = dayKey()) {
  if (key === today) return 'Today';
  if (key === addDays(today, 1)) return 'Tomorrow';
  if (key === addDays(today, -1)) return 'Yesterday';
  return `${shortWeekday(key)} ${longDate(key)}`;
}

/** "4:20 PM" */
export function clock(date: Date) {
  const hours = date.getHours();
  return `${hours % 12 || 12}:${two(date.getMinutes())} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** For lists of messages: the time today, "Yesterday", a weekday, or a date. */
export function shortTime(iso: string, now = new Date()) {
  const date = new Date(iso);
  const [day, today] = [dayKey(date), dayKey(now)];
  if (day === today) return clock(date);
  if (day === addDays(today, -1)) return 'Yesterday';
  if (day > addDays(today, -7)) return weekday(day);
  return longDate(day);
}

/** "20 April at 4:20 PM" */
export function longTime(iso: string) {
  const date = new Date(iso);
  return `${longDate(dayKey(date))} at ${clock(date)}`;
}
