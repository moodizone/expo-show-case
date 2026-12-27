import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { signInAs } from '@/db/actions';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 3, 20, 16, 20) });
  signInAs('sam');
});

test('the feed: closing the message, likes and opening a story', async () => {
  await renderRouter('./src/app', { initialUrl: '/feed' });

  await press('ok');
  expect(screen.queryByText('Weekly Progress')).toBeNull();

  await press('42 likes');
  expect(button('43 likes')).toBeSelected();
  // Liked before, in the mock data.
  expect(button('19 likes')).toBeSelected();
  await press('43 likes');
  expect(button('42 likes')).not.toBeSelected();

  await press(/^Weekly progress/);
  await waitFor(() => expect(screen).toHavePathname('/feed/cards'));

  await fireEvent.press(screen.getByRole('tab', { name: 'Home' }));
  await waitFor(() => expect(screen).toHavePathname('/'));
});

test('the map: cancelling every booking', async () => {
  await renderRouter('./src/app', { initialUrl: '/feed/map' });

  for (const title of ['Exhibition', 'Canyon walk', 'Concert at the lake']) {
    await press(`More about ${title}`);
    await press('Cancel this booking');
    await pass(500);
    expect(screen.queryByRole('button', { name: `More about ${title}` })).toBeNull();
  }
  expect(screen.getByText('Nothing booked')).toBeOnTheScreen();

  await press('Open the map');
  await press('Book a table for tonight');
  expect(screen.getByText('Booked for 9 PM')).toBeOnTheScreen();
});

test('posts: writing a comment', async () => {
  await renderRouter('./src/app', { initialUrl: '/feed/posts' });
  const field = screen.getAllByLabelText('Write a comment…')[0];
  if (!field) throw new Error('No comment field');

  await fireEvent.changeText(field, '   ');
  await fireEvent(field, 'submitEditing');
  expect(button('3 Comments')).toBeOnTheScreen();

  await fireEvent.changeText(field, 'See you there');
  await fireEvent(field, 'submitEditing');
  expect(field).toHaveDisplayValue('');
  expect(button('1 Comment')).toBeOnTheScreen();

  // A picture can be sent without a text.
  await fireEvent.press(screen.getAllByRole('button', { name: 'Attach a picture' })[2] as never);
  await press('Canyon');
  await pass(500);
  expect(screen.getAllByRole('button', { name: '1 Comment' })).toHaveLength(2);

  await press('4 Comments');
  expect(screen.getByText('See you there')).toBeOnTheScreen();
});

test('the gallery: adding tiles until there are no more, and removing one', async () => {
  await renderRouter('./src/app', { initialUrl: '/feed/gallery' });

  for (const title of ['Ready to swim', 'On the dance floor', 'Late at night']) {
    expect(screen.queryByRole('button', { name: title })).toBeNull();
    await press('Add new item');
    expect(button(title)).toBeOnTheScreen();
  }
  expect(screen.queryByRole('button', { name: 'Add new item' })).toBeNull();

  await press('Ready to swim');
  await press('Remove from the gallery');
  await pass(500);
  expect(screen.queryByRole('button', { name: 'Ready to swim' })).toBeNull();
  expect(button('Add new item')).toBeOnTheScreen();
});

test('courses: one lesson plays at a time, and moves on', async () => {
  await renderRouter('./src/app', { initialUrl: '/feed/courses' });

  await press(/^Start, What is it/);
  expect(button(/^Pause, What is it/)).toBeOnTheScreen();

  const lesson = () => button(/Breathe slowly/);
  await fireEvent.press(lesson());
  expect(button(/^Start, What is it/)).toBeOnTheScreen();
  expect(lesson()).toBeSelected();
  const before = lesson().props.accessibilityValue;
  await pass(2100);
  expect(lesson().props.accessibilityValue).not.toEqual(before);
});
