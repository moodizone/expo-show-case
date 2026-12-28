import type { SceneName } from '@/components/scene';
import type { DayKey } from '@/lib/dates';
import type { CartLine } from '@/lib/store';
import type { Tone } from '@/lib/tones';
import type { ThemeColor } from '@/lib/use-theme-color';

export type Settings = {
  /** Has seen the introduction. */
  onboarded: boolean;
  /** `system` follows the phone. */
  theme: 'light' | 'dark' | 'system';
  messages: boolean;
  notifications: boolean;
  /** Only for browsers. A phone remembers this itself. */
  rightToLeft: boolean;
};

export type User = {
  name: string;
  username: string;
  email: string;
  phone: string;
  emoji: string;
  tone: Tone;
};

export type OrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered';

export type Order = {
  id: string;
  /** Date and time, as ISO text. */
  createdAt: string;
  lines: (CartLine & { price: number })[];
  total: number;
  address: string;
  payment: string;
  status: OrderStatus;
};

export type Address = { id: string; label: string; street: string; city: string };

/** Only what a shop would show. The app never asks for a real card number. */
export type PaymentCard = { id: string; name: string; last4: string; expires: string; tone: Tone };

export type Comment = {
  id: string;
  author: string;
  emoji: string;
  text: string;
  scene?: SceneName;
  createdAt: string;
};

export type Post = {
  id: string;
  author: string;
  emoji: string;
  tone: Tone;
  createdAt: string;
  text: string;
  scenes: SceneName[];
  /** From other people. */
  likes: number;
  liked: boolean;
  saved: boolean;
  comments: Comment[];
};

export type Message = {
  id: string;
  contactId: string;
  fromMe: boolean;
  text: string;
  /** What is attached: the id of a recording, or the name of a scene. */
  recordingId?: string;
  scene?: SceneName;
  createdAt: string;
  read: boolean;
};

export type Notification = {
  id: string;
  kind: 'order' | 'message' | 'event' | 'like' | 'goal';
  title: string;
  text: string;
  createdAt: string;
  read: boolean;
  /** The page it opens. */
  href?: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string;
  start: DayKey;
  /** The last day, for events of more than one day. */
  end?: DayKey;
  /** "8:00 PM". Left out for whole days. */
  time?: string;
  tone: Tone;
  /** Shown in the feed as something that is booked. */
  booking?: { emoji?: string; scene?: SceneName };
};

export type Invitation = {
  id: string;
  from: string;
  emoji: string;
  tone: Tone;
  event: Omit<CalendarEvent, 'id'>;
};

/** One day of exercise. Minutes, except for the steps. */
export type ActivityDay = {
  date: DayKey;
  steps: number;
  walking: number;
  running: number;
  cycling: number;
  /** Hours. */
  sleep: number;
  /** Kilocalories used. */
  burned: number;
};

export type FoodGroup = 'vegetables' | 'grains' | 'fruit' | 'protein' | 'dairy';

export type Meal = {
  id: string;
  date: DayKey;
  name: string;
  emoji: string;
  group: FoodGroup;
  /** Kilocalories. */
  energy: number;
};

export type Habit = {
  id: string;
  title: string;
  emoji: string;
  color: ThemeColor;
  /** This month. */
  done: number;
  goal: number;
  /** In cents. */
  spent: number;
  /** What one more time costs, in cents. */
  cost: number;
};

export type Recording = {
  id: string;
  title: string;
  createdAt: string;
  /** Seconds. */
  duration: number;
  /** How loud it is over time, 0 to 1. */
  samples: number[];
};

export type Article = {
  id: string;
  title: string;
  summary: string;
  body: string[];
  minutes: number;
  scene: SceneName;
  saved: boolean;
  read: boolean;
};

/** Everything the app remembers. Each table is one row in the database. */
export type Tables = {
  settings: Settings;
  /** Null while nobody is signed in. */
  user: User | null;
  /** People who signed up on this phone. */
  accounts: User[];
  cart: CartLine[];
  /** Ids of products. */
  likedProducts: string[];
  /** Ids of stories in the feed. */
  likedStories: string[];
  /** Ids of the tiles in the gallery, in order. */
  gallery: string[];
  orders: Order[];
  addresses: Address[];
  cards: PaymentCard[];
  posts: Post[];
  messages: Message[];
  notifications: Notification[];
  events: CalendarEvent[];
  invitations: Invitation[];
  activity: ActivityDay[];
  meals: Meal[];
  habits: Habit[];
  recordings: Recording[];
  articles: Article[];
  /** Percent played, by lesson. */
  lessons: Record<string, number>;
  /** One to five stars, or 0. */
  rating: number;
};
