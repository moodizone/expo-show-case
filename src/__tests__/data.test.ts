import {
  addEvent,
  advanceOrder,
  answerInvitation,
  answerLater,
  doHabit,
  enterChat,
  fillActivity,
  logExercise,
  logMeal,
  placeOrder,
  signInAs,
  signOut,
  signUp,
  updateUser,
} from '@/db/actions';
import { readTable, reopenDatabase, resetDatabase, updateTable } from '@/db/database';
import { FOODS } from '@/db/seed';
import { storage } from '@/db/storage';
import { CONTACTS, toChats } from '@/lib/contacts';
import { addDays, dayKey, relativeDay, shortTime } from '@/lib/dates';
import {
  bookingTitle,
  eventsOn,
  eventTime,
  minutesOf,
  nextEvent,
  searchEvents,
} from '@/lib/events';
import { energyOn, lastDays, percentChange, shares } from '@/lib/health';
import { cropRecording, cutRecording } from '@/lib/recording';

const NOW = new Date(2026, 3, 20, 16, 20); // Monday
const TODAY = '2026-04-20';

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});

describe('the database', () => {
  test('keeps changes when the app opens again', () => {
    updateTable('rating', () => 4);
    reopenDatabase();
    expect(readTable('rating')).toBe(4);
  });

  test('starts again when the saved data cannot be read, or is from another version', () => {
    updateTable('rating', () => 4);
    storage.set('showcase:posts', '{broken');
    reopenDatabase();
    expect(readTable('posts')).toHaveLength(3);
    expect(readTable('rating')).toBe(0);

    updateTable('rating', () => 4);
    storage.set('showcase:version', '0');
    reopenDatabase();
    expect(readTable('rating')).toBe(0);
  });

  test('a reset keeps you signed in, unless it is a full one', () => {
    signInAs('sam');
    updateTable('rating', () => 4);
    resetDatabase();
    expect(readTable('rating')).toBe(0);
    expect(readTable('user')?.username).toBe('sam');

    resetDatabase({ everything: true });
    expect(readTable('user')).toBeNull();
    expect(readTable('settings').onboarded).toBe(false);
  });
});

test('signing in finds the account you made on this phone', () => {
  signUp({ name: 'Sam Lee', username: 'sam', phone: '' });
  updateUser({ email: 'lee@example.com' });
  signOut();
  signInAs(' SAM ');
  expect(readTable('user')).toMatchObject({ name: 'Sam Lee', email: 'lee@example.com' });
  expect(JSON.stringify(readTable('accounts'))).not.toMatch(/password/i);
});

test('an order empties the cart, and shows up in the calendar and the notifications', () => {
  const order = placeOrder({ address: 'Home', payment: 'When it arrives' });

  expect(order).toMatchObject({ id: '1043', total: 18000, status: 'placed' });
  expect(readTable('cart')).toEqual([]);
  expect(eventsOn(readTable('events'), '2026-04-23').map(({ title }) => title)).toContain(
    'Delivery of order 1043',
  );
  expect(readTable('notifications')[0]?.href).toBe('/orders/1043');

  for (const status of ['packed', 'shipped', 'delivered', 'delivered']) {
    advanceOrder(order.id);
    expect(readTable('orders')[0]?.status).toBe(status);
  }
  expect(readTable('notifications')).toHaveLength(3 + 4);
});

test('no notifications when they are off', () => {
  updateTable('settings', (settings) => ({ ...settings, notifications: false }));
  placeOrder({ address: 'Home', payment: 'When it arrives' });
  expect(readTable('notifications')).toHaveLength(3);
});

test('invitations go to the calendar only when accepted', () => {
  const before = readTable('events').length;
  answerInvitation('dinner', true);
  answerInvitation('football', false);
  answerInvitation('nothing', true);
  expect(readTable('events')).toHaveLength(before + 1);
  expect(readTable('invitations').map(({ id }) => id)).toEqual(['birthday']);
});

describe('chats', () => {
  test('show the last message, newest first', () => {
    const chats = toChats(CONTACTS, readTable('messages'), NOW);
    expect(chats.map(({ firstName }) => firstName).slice(0, 3)).toEqual(['Alice', 'Ben', 'Chloe']);
    expect(chats[0]).toMatchObject({ unread: 3, time: '3:22 PM', seen: false });
    expect(chats[2]).toMatchObject({ kind: 'voice', message: 'Sent a voice message' });
    expect(chats.find(({ firstName }) => firstName === 'Ivan')).toMatchObject({ seen: true });
    expect(toChats(CONTACTS, [], NOW)[0]).toMatchObject({ unread: 0, message: undefined });
  });

  test('an answer is only new while the chat is closed', () => {
    const unread = () =>
      readTable('messages').filter(({ contactId, read }) => contactId === '1' && !read).length;
    const leave = enterChat('1');
    expect(unread()).toBe(0);
    answerLater('1', 'Alice Smith');
    jest.runAllTimers();
    expect(unread()).toBe(0);
    expect(readTable('messages').at(-1)).toMatchObject({ contactId: '1', fromMe: false });

    leave();
    answerLater('1', 'Alice Smith');
    jest.runAllTimers();
    expect(unread()).toBe(1);
    expect(readTable('notifications')[0]).toMatchObject({ title: 'Alice Smith', href: '/chat/1' });
  });
});

describe('health', () => {
  test('exercise and meals count for today', () => {
    const before = readTable('activity').at(-1);
    const energy = energyOn(readTable('meals'), TODAY);
    logExercise('running', 30);
    logMeal(FOODS[0] as (typeof FOODS)[number]);
    const after = readTable('activity').at(-1);

    expect(after?.date).toBe(TODAY);
    expect(after?.running).toBe((before?.running ?? 0) + 30);
    expect(after?.steps).toBe((before?.steps ?? 0) + 30 * 140);
    expect(energyOn(readTable('meals'), TODAY)).toBe(energy + 320);
  });

  test('days without the app get an empty row', () => {
    readTable('activity');
    jest.setSystemTime(new Date(2026, 3, 23, 9));
    fillActivity();
    fillActivity();
    const days = lastDays(readTable('activity'), 4, dayKey());
    expect(days.map(({ date }) => date)).toEqual([
      '2026-04-20',
      '2026-04-21',
      '2026-04-22',
      '2026-04-23',
    ]);
    expect(days.at(-1)?.steps).toBe(0);
  });

  test('a goal is celebrated once', () => {
    for (let i = 0; i < 4; i++) doHabit('relax');
    const goals = readTable('notifications').filter(({ title }) => title.startsWith('Relax'));
    expect(goals).toHaveLength(1);
    expect(readTable('habits')[0]).toMatchObject({ done: 10, spent: 200000 });
  });

  test('percentages', () => {
    expect(shares([1, 1, 1])).toEqual([34, 33, 33]);
    expect(shares([0, 0])).toEqual([0, 0]);
    expect(percentChange(150, 100)).toBe(50);
    expect(percentChange(50, 0)).toBe(0);
  });
});

describe('dates and events', () => {
  test('days in words', () => {
    expect(relativeDay(TODAY)).toBe('Today');
    expect(relativeDay('2026-04-19')).toBe('Yesterday');
    expect(relativeDay('2026-05-01')).toBe('Fri 1 May');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(shortTime(new Date(2026, 3, 20, 0, 5).toISOString())).toBe('12:05 AM');
    expect(shortTime(new Date(2026, 3, 15).toISOString())).toBe('Wednesday');
  });

  test('titles of bookings', () => {
    const on = (start: string, time?: string) =>
      bookingTitle({ id: '', title: '', tone: 'coral', start, time }, TODAY);
    expect(on(TODAY, '8:00 PM')).toBe('Booked for 8 PM');
    expect(on(TODAY)).toBe('Booked for today');
    expect(on('2026-04-23', '9:30 AM')).toBe('Booked for Thursday');
    expect(on('2026-04-27')).toBe('Booked for 27 April');
  });

  test('the next event has not begun yet', () => {
    const at = (id: string, start: string, time?: string) =>
      ({ id, title: id, start, time, tone: 'meadow' }) as const;
    const events = [
      at('later', TODAY, '6:30 PM'),
      at('over', TODAY, '9:00 AM'),
      at('tomorrow', addDays(TODAY, 1), '8:00 AM'),
    ];
    const next = (hours: number) => nextEvent(events, new Date(2026, 3, 20, hours, 20))?.id;
    expect([next(8), next(10), next(19)]).toEqual(['over', 'later', 'tomorrow']);
    expect(nextEvent([...events, at('all day', TODAY)], new Date(2026, 3, 20, 19))?.id).toBe(
      'all day',
    );
  });

  test('events of a day are in the order of their time', () => {
    addEvent({ title: 'Lunch', start: TODAY, time: '12:30 PM', tone: 'coral' });
    addEvent({ title: 'Holiday', start: TODAY, end: '2026-04-22', tone: 'coral' });
    const events = readTable('events');
    expect(eventsOn(events, TODAY).map(({ title }) => title)).toEqual([
      'Holiday',
      'Lunch',
      'Gym with Emil',
      'Exhibition',
    ]);
    expect(eventsOn(events, '2026-04-22').map(({ title }) => title)).toEqual(['Holiday']);
    expect(searchEvents(events, ' GYM ')).toHaveLength(1);
    expect(minutesOf('12:00 AM')).toBe(0);
    const holiday = eventsOn(events, TODAY)[0];
    expect(holiday && eventTime(holiday, TODAY)).toBe('Today to Wed 22 April');
  });
});

describe('recordings', () => {
  const sound = { duration: 10, samples: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] };

  test('crop keeps the part, cut removes it', () => {
    const part = { start: 2, end: 5 };
    expect(cropRecording(sound, part)).toEqual({ duration: 3, samples: [3, 4, 5] });
    expect(cutRecording(sound, part)).toEqual({ duration: 7, samples: [1, 2, 6, 7, 8, 9, 10] });
  });

  test('never leaves less than a second', () => {
    expect(cropRecording(sound, { start: 1, end: 1.5 })).toBe(sound);
    expect(cutRecording(sound, { start: 0, end: 10 })).toBe(sound);
  });
});
