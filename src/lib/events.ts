import type { CalendarEvent } from '@/db/types';
import { addDays, type DayKey, dayKey, longDate, relativeDay, weekday } from '@/lib/dates';

/** By day, and within a day: whole days first, then by time. */
const byTime = (a: CalendarEvent, b: CalendarEvent) =>
  a.start.localeCompare(b.start) || minutesOf(a.time) - minutesOf(b.time);

/** "8:30 PM" as minutes since midnight, and -1 for whole days. */
export function minutesOf(time?: string) {
  const [, hours, minutes, half] = time?.match(/^(\d+):(\d+) (AM|PM)$/) ?? [];
  if (!hours) return -1;
  return (Number(hours) % 12) * 60 + Number(minutes) + (half === 'PM' ? 720 : 0);
}

export function eventsOn(events: CalendarEvent[], day: DayKey) {
  return events.filter(({ end, start }) => day >= start && day <= (end ?? start)).sort(byTime);
}

export function eventsAfter(events: CalendarEvent[], day: DayKey) {
  return events.filter(({ start }) => start > day).sort(byTime);
}

/** The first event that has not begun yet. Whole days count until they are over. */
export function nextEvent(events: CalendarEvent[], now = new Date()) {
  const today = dayKey(now);
  const minutes = now.getHours() * 60 + now.getMinutes();
  return eventsAfter(events, addDays(today, -1)).find(
    ({ start, time }) => start > today || !time || minutesOf(time) >= minutes,
  );
}

export function searchEvents(events: CalendarEvent[], query: string) {
  const search = query.trim().toLowerCase();
  return events.filter(({ title }) => title.toLowerCase().includes(search)).sort(byTime);
}

/** "Today, 8:00 PM", or "Mon 20 April to Wed 22 April" */
export function eventTime({ end, start, time }: CalendarEvent, today?: DayKey) {
  const days = end
    ? `${relativeDay(start, today)} to ${relativeDay(end, today)}`
    : relativeDay(start, today);
  return time ? `${days}, ${time}` : days;
}

/** Short enough for the title of a card. */
export function bookingTitle({ start, time }: CalendarEvent, today: DayKey) {
  if (start === today && time) return `Booked for ${time.replace(':00', '')}`;
  if (start === today) return 'Booked for today';
  if (start > today && start < addDays(today, 7)) return `Booked for ${weekday(start)}`;
  return `Booked for ${longDate(start)}`;
}
