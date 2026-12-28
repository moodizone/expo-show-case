import { addDays, type DayKey, dayKey, fromDayKey } from '@/lib/dates';
import { FRIENDS, TILES } from '@/lib/gallery';

import type { ActivityDay, FoodGroup, Meal, Message, Tables } from './types';

export const FOODS: Omit<Meal, 'id' | 'date'>[] = [
  { name: 'Green salad', emoji: '🥗', group: 'vegetables', energy: 320 },
  { name: 'Broccoli soup', emoji: '🥦', group: 'vegetables', energy: 280 },
  { name: 'Noodles', emoji: '🍜', group: 'grains', energy: 610 },
  { name: 'Sandwich', emoji: '🥪', group: 'grains', energy: 540 },
  { name: 'Porridge', emoji: '🥣', group: 'grains', energy: 390 },
  { name: 'Grapes', emoji: '🍇', group: 'fruit', energy: 120 },
  { name: 'Banana', emoji: '🍌', group: 'fruit', energy: 110 },
  { name: 'Eggs', emoji: '🍳', group: 'protein', energy: 350 },
  { name: 'Grilled fish', emoji: '🐟', group: 'protein', energy: 480 },
  { name: 'Cheese', emoji: '🧀', group: 'dairy', energy: 260 },
  { name: 'Doughnut', emoji: '🍩', group: 'grains', energy: 330 },
];

/** What is eaten in one week, as positions in FOODS. */
const MENU = [
  [4, 0, 8, 6],
  [4, 3, 1, 5],
  [7, 2, 0, 9],
  [4, 0, 2, 6],
  [4, 3, 8, 1],
  [7, 2, 0, 10],
  [7, 1, 2, 5],
];

/** The same "random" numbers every time, between 0 and 1. */
const noise = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export const ACTIVITY_DAYS = 42;

function activity(today: DayKey): ActivityDay[] {
  return Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
    const date = addDays(today, i - ACTIVITY_DAYS + 1);
    const weekend = [0, 6].includes(fromDayKey(date).getDay());
    const walking = Math.round(28 + noise(i) * 42 + (weekend ? 18 : 0));
    const running = noise(i + 50) > 0.45 ? Math.round(12 + noise(i + 90) * 26) : 0;
    const cycling = Math.round(noise(i + 200) * (weekend ? 70 : 38));

    return {
      date,
      walking,
      running,
      cycling,
      steps: walking * 95 + running * 140,
      sleep: Math.round((6 + noise(i + 300) * 2.6 + (weekend ? 0.6 : 0)) * 10) / 10,
      burned: 1250 + walking * 4 + running * 11 + cycling * 8,
    };
  });
}

function meals(today: DayKey): Meal[] {
  return Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
    const date = addDays(today, i - ACTIVITY_DAYS + 1);
    return (MENU[i % MENU.length] ?? []).flatMap((food, j) => {
      const meal = FOODS[food];
      return meal ? [{ ...meal, date, id: `${date}-${j}` }] : [];
    });
  }).flat();
}

/** A recording that looks like someone talking: loud words with pauses between them. */
function samples(seed: number, count = 90) {
  return Array.from({ length: count }, (_, i) => {
    const sentence = 0.35 + 0.65 * Math.abs(Math.sin((i + seed) / 5.5));
    return Math.round(Math.max(0.04, sentence * (0.35 + noise(i + seed * 100) * 0.65)) * 100) / 100;
  });
}

/** What the app contains the first time it opens. All dates are close to today. */
export function createSeed(now = new Date()): Tables {
  const today = dayKey(now);
  const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000).toISOString();
  const [HOUR, DAY] = [60, 60 * 24];
  const message = (
    contactId: string,
    minutes: number,
    text: string,
    extra: Partial<Message> = {},
  ): Message => ({
    id: `${contactId}-${minutes}`,
    contactId,
    text,
    fromMe: false,
    read: true,
    createdAt: ago(minutes),
    ...extra,
  });
  const me = { fromMe: true };
  const unread = { read: false };

  return {
    settings: {
      onboarded: false,
      theme: 'system',
      messages: true,
      notifications: true,
      rightToLeft: false,
    },
    user: null,
    accounts: [],
    cart: [
      { productId: 'red-hoodie', size: 'M', quantity: 1 },
      { productId: 'mint-hoodie', size: 'M', quantity: 1 },
    ],
    likedProducts: ['pink-hoodie', 'red-hoodie'],
    likedStories: ['coast'],
    gallery: [FRIENDS, ...TILES].map(({ id }) => id),
    orders: [
      {
        id: '1042',
        createdAt: ago(3 * DAY),
        lines: [{ productId: 'running-shoes', size: '42', quantity: 1, price: 8900 }],
        total: 8900,
        address: 'Home, 12 Canal Street, Amsterdam',
        payment: 'Card ending in 4242',
        status: 'shipped',
      },
      {
        id: '1017',
        createdAt: ago(24 * DAY),
        lines: [
          { productId: 'blue-shirt', size: 'L', quantity: 2, price: 3500 },
          { productId: 'canvas-shoes', size: '42', quantity: 1, price: 5400 },
        ],
        total: 12400,
        address: 'Work, 8 Station Square, Amsterdam',
        payment: 'Card ending in 4242',
        status: 'delivered',
      },
    ],
    addresses: [
      { id: 'home', label: 'Home', street: '12 Canal Street', city: 'Amsterdam' },
      { id: 'work', label: 'Work', street: '8 Station Square', city: 'Amsterdam' },
    ],
    cards: [
      { id: 'first', name: 'Everyday card', last4: '4242', expires: '08/29', tone: 'meadow' },
      { id: 'second', name: 'Travel card', last4: '1881', expires: '02/28', tone: 'cobalt' },
    ],
    posts: [
      {
        id: 'ideas',
        author: 'Alice Smith',
        emoji: '👩🏾',
        tone: 'coral',
        createdAt: ago(5 * HOUR),
        text: 'We’re interested in your ideas and would be glad to build something bigger out of it.',
        scenes: ['stream', 'terraces', 'hills'],
        likes: 49,
        liked: false,
        saved: true,
        comments: [
          { author: 'Emil Novak', emoji: '🧔🏻', text: 'Count me in!', minutes: 280 },
          { author: 'Hana Sato', emoji: '👧🏻', text: 'When do we start?', minutes: 190 },
          { author: 'Kofi Mensah', emoji: '👨🏾', text: 'Such a good place for it.', minutes: 40 },
        ].map(({ minutes, ...comment }) => ({
          ...comment,
          id: `ideas-${minutes}`,
          createdAt: ago(minutes),
        })),
      },
      {
        id: 'weekend',
        author: 'Ben Okafor',
        emoji: '👨🏻',
        tone: 'sunglow',
        createdAt: ago(2 * DAY),
        text: 'Two days by the sea, and no phone signal at all.',
        scenes: ['coast'],
        likes: 12,
        liked: false,
        saved: false,
        comments: [
          {
            id: 'weekend-1',
            author: 'Julia Costa',
            emoji: '👩🏼',
            text: 'Jealous.',
            createdAt: ago(1.5 * DAY),
          },
        ],
      },
      {
        id: 'ride',
        author: 'Chloe Wu',
        emoji: '👩🏻',
        tone: 'meadow',
        createdAt: ago(4 * DAY),
        text: 'Sixty kilometres around the lake. My legs have stopped talking to me.',
        scenes: ['lake', 'hills'],
        likes: 31,
        liked: true,
        saved: false,
        comments: [],
      },
    ],
    messages: [
      message('1', 26 * HOUR, 'Did you see the plans for the summer trip?'),
      message('1', 25.5 * HOUR, 'Just now. I love the second route!', me),
      message('1', 62, 'I added the hut near the lake to it', unread),
      message('1', 60, 'Have a look when you can', unread),
      message('1', 58, 'Great. I will have a look at the trains', unread),
      message('2', 95, 'What time is the train?', me),
      message('2', 90, 'See you at the station'),
      message('3', 3 * HOUR, 'Voice message', { recordingId: 'chloe' }),
      message('4', 5 * HOUR, 'Photo', { ...unread, scene: 'terraces' }),
      message('5', 6 * HOUR, 'Dinner on Friday?', unread),
      message('6', 9 * HOUR, 'Try turning it off and on again', me),
      message('6', 8.8 * HOUR, 'Thanks, that worked'),
      message('7', 1.1 * DAY, 'Voice message', { recordingId: 'fatima' }),
      message('8', 1.4 * DAY, 'The keys are with the neighbours', unread),
      message('9', 1.9 * DAY, 'Photo', { scene: 'coast' }),
      message('10', 3 * DAY, 'Good luck with the interview!'),
      message('10', 2.9 * DAY, 'Thank you! It went well', me),
      message('11', 4 * DAY, 'I found your umbrella'),
      message('12', 5 * DAY, 'Same time next week'),
    ],
    notifications: [
      {
        id: 'shipped',
        kind: 'order',
        title: 'Your order is on its way',
        text: 'Order 1042 should arrive tomorrow.',
        createdAt: ago(130),
        read: false,
        href: '/orders/1042',
      },
      {
        id: 'comment',
        kind: 'like',
        title: 'Chloe Wu liked your story',
        text: 'A walk by the sea',
        createdAt: ago(7 * HOUR),
        read: false,
        href: '/feed',
      },
      {
        id: 'goal',
        kind: 'goal',
        title: 'You are on track',
        text: 'You moved on five days last week.',
        createdAt: ago(1.2 * DAY),
        read: true,
        href: '/statistics',
      },
    ],
    events: [
      {
        id: 'exhibition',
        title: 'Exhibition',
        description:
          'This is an event manager that will help you choose the most interesting exhibition.',
        start: today,
        time: '8:00 PM',
        tone: 'coral',
        booking: { emoji: '🖼️' },
      },
      {
        id: 'walk',
        title: 'Canyon walk',
        description: 'A guided walk through the canyon. Bring water and good shoes.',
        start: addDays(today, 3),
        time: '9:30 AM',
        tone: 'sunglow',
        booking: { scene: 'canyon' },
      },
      {
        id: 'concert',
        title: 'Concert at the lake',
        description: 'Open air concert at the lake. The doors open at seven.',
        start: addDays(today, 9),
        time: '7:00 PM',
        tone: 'meadow',
        booking: { scene: 'lake' },
      },
      { id: 'gym', title: 'Gym with Emil', start: today, time: '6:30 PM', tone: 'meadow' },
      {
        id: 'dentist',
        title: 'Dentist',
        start: addDays(today, -4),
        time: '10:15 AM',
        tone: 'coral',
      },
      {
        id: 'trip',
        title: 'Weekend by the sea',
        start: addDays(today, -9),
        end: addDays(today, -7),
        tone: 'coral',
      },
      {
        id: 'course',
        title: 'Photography course',
        description: 'Three days, with a walk at sunrise.',
        start: addDays(today, 12),
        end: addDays(today, 14),
        tone: 'meadow',
      },
      {
        id: 'review',
        title: 'Project review',
        start: addDays(today, 1),
        time: '2:00 PM',
        tone: 'cobalt',
      },
    ],
    invitations: [
      {
        id: 'dinner',
        from: 'Sara Ahmadi',
        emoji: '👩🏽',
        tone: 'royal',
        event: {
          title: 'Dinner at Sara’s',
          start: addDays(today, 5),
          time: '7:30 PM',
          tone: 'royal',
        },
      },
      {
        id: 'football',
        from: 'Kofi Mensah',
        emoji: '👨🏾',
        tone: 'meadow',
        event: {
          title: 'Football in the park',
          start: addDays(today, 6),
          time: '11:00 AM',
          tone: 'meadow',
        },
      },
      {
        id: 'birthday',
        from: 'Julia Costa',
        emoji: '👩🏼',
        tone: 'sunglow',
        event: {
          title: 'Julia’s birthday',
          start: addDays(today, 16),
          time: '8:00 PM',
          tone: 'sunglow',
        },
      },
    ],
    activity: activity(today),
    meals: meals(today),
    habits: [
      {
        id: 'relax',
        title: 'Relax',
        emoji: '😴',
        color: '--color-coral-300',
        done: 6,
        goal: 8,
        spent: 120000,
        cost: 20000,
      },
      {
        id: 'gym',
        title: 'Gym',
        emoji: '💪',
        color: '--color-sunglow-300',
        done: 7,
        goal: 15,
        spent: 70000,
        cost: 10000,
      },
      {
        id: 'swimming',
        title: 'Swimming',
        emoji: '💦',
        color: '--color-meadow-300',
        done: 3,
        goal: 8,
        spent: 30000,
        cost: 10000,
      },
      {
        id: 'bike',
        title: 'Bike',
        emoji: '😁',
        color: '--color-coral-300',
        done: 9,
        goal: 12,
        spent: 4500,
        cost: 500,
      },
    ],
    recordings: [
      {
        id: 'idea',
        title: 'An idea for the app',
        createdAt: ago(2 * DAY),
        duration: 260,
        samples: samples(3),
      },
      {
        id: 'chloe',
        title: 'Chloe Wu',
        createdAt: ago(3 * HOUR),
        duration: 34,
        samples: samples(11),
      },
      {
        id: 'fatima',
        title: 'Fatima Haddad',
        createdAt: ago(1.1 * DAY),
        duration: 71,
        samples: samples(27),
      },
    ],
    articles: [
      {
        id: 'mornings',
        title: 'Slow mornings',
        summary: 'Why the first half hour decides the rest of the day.',
        minutes: 3,
        scene: 'hills',
        saved: true,
        read: false,
        body: [
          'Most people reach for a screen within a minute of waking up. The day then starts with what other people want.',
          'Try the opposite for a week. Open a window, drink some water, and walk around the block before you look at anything.',
          'It does not have to be long. Ten minutes is enough to notice the difference by Friday.',
        ],
      },
      {
        id: 'packing',
        title: 'Pack for two days',
        summary: 'One small bag is enough for a weekend away.',
        minutes: 4,
        scene: 'coast',
        saved: true,
        read: false,
        body: [
          'Lay out everything you want to take. Then put half of it back.',
          'Choose clothes in two colours, so that everything goes together. Wear the heaviest shoes on the train.',
          'Leave some space. You will come home with something.',
        ],
      },
      {
        id: 'canyon',
        title: 'Walking in the heat',
        summary: 'Start early, carry more water than you think.',
        minutes: 5,
        scene: 'canyon',
        saved: true,
        read: true,
        body: [
          'The best light in a canyon is also the coolest: the two hours after sunrise.',
          'Plan half a litre of water for every hour, and turn around when half of it is gone.',
          'A hat with a wide edge does more than any cream.',
        ],
      },
    ],
    lessons: { breathe: 75, stretch: 75, sleep: 40 },
    rating: 0,
  };
}

export const FOOD_GROUPS: Record<FoodGroup, { label: string; emoji: string }> = {
  dairy: { label: 'Dairy', emoji: '🧀' },
  fruit: { label: 'Fruit', emoji: '🍇' },
  protein: { label: 'Protein', emoji: '🐟' },
  vegetables: { label: 'Vegetables', emoji: '🥦' },
  grains: { label: 'Grains', emoji: '🍞' },
};
