import { Uniwind } from 'uniwind';

import { addDays, clock, dayKey } from '@/lib/dates';
import { ORDER_STEPS } from '@/lib/orders';
import { cartTotal, PRODUCTS } from '@/lib/store';

import { newId, readTable, updateTable } from './database';
import type {
  ActivityDay,
  CalendarEvent,
  Comment,
  Meal,
  Message,
  Notification,
  Order,
  Post,
  Recording,
  Settings,
  User,
} from './types';

/** Changes one row of a table that is a list. */
function change<Row extends { id: string }>(
  rows: Row[],
  id: string,
  values: Partial<NoInfer<Row>>,
) {
  return rows.map((row) => (row.id === id ? { ...row, ...values } : row));
}

const without = <Row extends { id: string }>(rows: Row[], id: string) =>
  rows.filter((row) => row.id !== id);

// The person who uses the app

export function finishOnboarding() {
  updateTable('settings', (settings) => ({ ...settings, onboarded: true }));
}

/** Uniwind knows the theme that is on the screen, so it has to hear about a new one. */
export function applyTheme() {
  Uniwind.setTheme(readTable('settings').theme);
}

export function changeSettings(values: Partial<Settings>) {
  updateTable('settings', (settings) => ({ ...settings, ...values }));
  if (values.theme) applyTheme();
}

const createUser = (values: Partial<User> & { username: string }): User => ({
  name: values.username,
  email: `${values.username.toLowerCase().replace(/[^a-z0-9.]/g, '') || 'someone'}@example.com`,
  phone: '+31 20 555 0123',
  emoji: '🐥',
  tone: 'sunglow',
  ...values,
});

/** Finds the person who signed up with this name, or makes one up: any name can sign in. */
export function signInAs(username: string) {
  const known = readTable('accounts').find(
    (account) => account.username.toLowerCase() === username.trim().toLowerCase(),
  );
  updateTable('user', () => known ?? createUser({ username: username.trim() }));
  finishOnboarding();
}

export function signUp(values: { name: string; username: string; phone: string }) {
  const user = createUser({
    username: values.username || 'guest',
    name: values.name || 'Guest',
    ...(values.phone && { phone: values.phone }),
  });
  updateTable('accounts', (accounts) => [
    ...accounts.filter(({ username }) => username !== user.username),
    user,
  ]);
  updateTable('user', () => user);
  finishOnboarding();
}

export function updateUser(values: Partial<User>) {
  const user = readTable('user');
  if (!user) return;
  const next = { ...user, ...values };
  updateTable('user', () => next);
  updateTable('accounts', (accounts) =>
    accounts.map((account) => (account.username === user.username ? next : account)),
  );
}

export const signOut = () => updateTable('user', () => null);

// Notifications

export function notify(values: Omit<Notification, 'id' | 'createdAt' | 'read'>) {
  if (!readTable('settings').notifications) return;
  updateTable('notifications', (all) => [
    { ...values, id: newId(), createdAt: new Date().toISOString(), read: false },
    ...all,
  ]);
}

export function markNotificationRead(id: string) {
  updateTable('notifications', (all) => change(all, id, { read: true }));
}

export function markAllNotificationsRead() {
  updateTable('notifications', (all) => all.map((item) => ({ ...item, read: true })));
}

// Orders

/** Turns the cart into an order. Nothing is paid. */
export function placeOrder({ address, payment }: Pick<Order, 'address' | 'payment'>) {
  const cart = readTable('cart');
  const last = Math.max(1042, ...readTable('orders').map(({ id }) => Number(id) || 0));
  const order: Order = {
    id: String(last + 1),
    createdAt: new Date().toISOString(),
    lines: cart.map((line) => ({
      ...line,
      price: PRODUCTS.find(({ id }) => id === line.productId)?.price ?? 0,
    })),
    total: cartTotal(cart, PRODUCTS),
    address,
    payment,
    status: 'placed',
  };
  updateTable('orders', (orders) => [order, ...orders]);
  updateTable('cart', () => []);
  updateTable('events', (events) => [
    ...events,
    {
      id: `order-${order.id}`,
      title: `Delivery of order ${order.id}`,
      start: addDays(dayKey(), 3),
      tone: 'carrot',
    },
  ]);
  notify({
    kind: 'order',
    title: 'Thank you for your order',
    text: `We are packing order ${order.id}.`,
    href: `/orders/${order.id}`,
  });
  return order;
}

/** Moves an order to its next step. In a real shop, the server would do this. */
export function advanceOrder(id: string) {
  const order = readTable('orders').find((item) => item.id === id);
  const status = order && ORDER_STEPS[ORDER_STEPS.indexOf(order.status) + 1];
  if (!status) return;
  updateTable('orders', (orders) => change(orders, id, { status }));
  const text = {
    placed: '',
    packed: `Order ${id} is packed.`,
    shipped: `Order ${id} is on its way.`,
    delivered: `Order ${id} was delivered.`,
  }[status];
  notify({ kind: 'order', title: 'News about your order', text, href: `/orders/${id}` });
}

// Posts

export function updatePost(id: string, values: Partial<Pick<Post, 'liked' | 'saved'>>) {
  updateTable('posts', (posts) => change(posts, id, values));
}

const myself = () => {
  const user = readTable('user');
  return { author: user?.name ?? 'Guest', emoji: user?.emoji ?? '🐥' };
};

export function addComment(postId: string, { scene, text }: Pick<Comment, 'scene' | 'text'>) {
  const comment = { ...myself(), id: newId(), text, scene, createdAt: new Date().toISOString() };
  updateTable('posts', (posts) =>
    posts.map((post) =>
      post.id === postId ? { ...post, comments: [...post.comments, comment] } : post,
    ),
  );
}

export function addPost({ scenes, text }: Pick<Post, 'scenes' | 'text'>) {
  const post: Post = {
    ...myself(),
    id: newId(),
    tone: readTable('user')?.tone ?? 'sunglow',
    createdAt: new Date().toISOString(),
    text,
    scenes,
    likes: 0,
    liked: false,
    saved: false,
    comments: [],
  };
  updateTable('posts', (posts) => [post, ...posts]);
}

export const removePost = (id: string) => updateTable('posts', (posts) => without(posts, id));

// Messages

export function sendMessage(
  contactId: string,
  values: Pick<Message, 'text'> & Partial<Pick<Message, 'recordingId' | 'scene' | 'fromMe'>>,
) {
  updateTable('messages', (messages) => [
    ...messages,
    {
      fromMe: true,
      ...values,
      id: newId(),
      contactId,
      createdAt: new Date().toISOString(),
      read: true,
    },
  ]);
}

/** The chat that is on the screen, where new messages are read right away. */
let openChat: string | null = null;

/** Call this when a chat opens. Returns a function for when it closes. */
export function enterChat(contactId: string) {
  openChat = contactId;
  markChatRead(contactId);
  return () => {
    if (openChat === contactId) openChat = null;
  };
}

const ANSWERS = ['Sounds good!', 'Let me think about it', 'Haha, true', 'Can we talk tomorrow?'];

/** Nobody is there, so the app answers for them after a moment. */
export function answerLater(contactId: string, name: string) {
  const count = readTable('messages').filter((item) => item.contactId === contactId).length;
  const text = ANSWERS[count % ANSWERS.length] ?? '';
  return setTimeout(() => {
    sendMessage(contactId, { text, fromMe: false });
    if (openChat === contactId) return;
    updateTable('messages', (all) =>
      all.map((item, i) => (i === all.length - 1 ? { ...item, read: false } : item)),
    );
    if (readTable('settings').messages) {
      notify({ kind: 'message', title: name, text, href: `/chat/${contactId}` });
    }
  }, 1600);
}

export function markChatRead(contactId: string) {
  updateTable('messages', (messages) =>
    messages.some((message) => message.contactId === contactId && !message.read)
      ? messages.map((message) =>
          message.contactId === contactId ? { ...message, read: true } : message,
        )
      : messages,
  );
}

// Calendar

export function addEvent(event: Omit<CalendarEvent, 'id'>) {
  const id = newId();
  updateTable('events', (events) => [...events, { ...event, id }]);
  return id;
}

export const removeEvent = (id: string) => updateTable('events', (events) => without(events, id));

export function answerInvitation(id: string, accept: boolean) {
  const invitation = readTable('invitations').find((item) => item.id === id);
  if (!invitation) return;
  if (accept) addEvent(invitation.event);
  updateTable('invitations', (invitations) => without(invitations, id));
}

// Health

export type Exercise = 'walking' | 'running' | 'cycling';

/** Roughly, per minute. */
const EFFORT: Record<Exercise, { steps: number; burned: number }> = {
  walking: { steps: 95, burned: 4 },
  running: { steps: 140, burned: 11 },
  cycling: { steps: 0, burned: 8 },
};

const restingDay = (date: string): ActivityDay => ({
  date,
  steps: 0,
  walking: 0,
  running: 0,
  cycling: 0,
  sleep: 7,
  burned: 1250,
});

/** Adds a row for every day since the app was last open, up to today. */
export function fillActivity(today = dayKey()) {
  updateTable('activity', (days) => {
    const last = days.at(-1)?.date ?? addDays(today, -1);
    if (last >= today) return days;
    const missing: ActivityDay[] = [];
    for (let date = addDays(last, 1); date <= today; date = addDays(date, 1)) {
      missing.push(restingDay(date));
    }
    // A phone that was off for a year does not need a year of empty days.
    return [...days, ...missing].slice(-60);
  });
}

export function logExercise(exercise: Exercise, minutes: number) {
  fillActivity();
  const { burned, steps } = EFFORT[exercise];
  updateTable('activity', (days) =>
    days.map((day) =>
      day.date === dayKey()
        ? {
            ...day,
            [exercise]: day[exercise] + minutes,
            steps: day.steps + minutes * steps,
            burned: day.burned + minutes * burned,
          }
        : day,
    ),
  );
}

export function logMeal(meal: Omit<Meal, 'id' | 'date'>) {
  updateTable('meals', (meals) => [...meals, { ...meal, id: newId(), date: dayKey() }]);
}

export function doHabit(id: string) {
  updateTable('habits', (habits) =>
    habits.map((habit) =>
      habit.id === id ? { ...habit, done: habit.done + 1, spent: habit.spent + habit.cost } : habit,
    ),
  );
  const habit = readTable('habits').find((item) => item.id === id);
  if (habit && habit.done === habit.goal) {
    notify({
      kind: 'goal',
      title: `${habit.title}: goal reached`,
      text: `That is ${habit.goal} times this month.`,
      href: '/progress',
    });
  }
}

// Recordings

export function saveRecording(values: Omit<Recording, 'id' | 'createdAt'>) {
  const recording = { ...values, id: newId(), createdAt: new Date().toISOString() };
  updateTable('recordings', (recordings) => [recording, ...recordings]);
  return recording;
}

export const newRecordingTitle = () => `Recording at ${clock(new Date())}`;

export const removeRecording = (id: string) =>
  updateTable('recordings', (recordings) => without(recordings, id));

// Reading

export function updateArticle(id: string, values: { saved?: boolean; read?: boolean }) {
  updateTable('articles', (articles) => change(articles, id, values));
}
