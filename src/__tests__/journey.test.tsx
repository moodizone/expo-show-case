import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { signInAs } from '@/db/actions';
import { readTable, reopenDatabase } from '@/db/database';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
const link = (name: string) => fireEvent.press(screen.getByRole('link', { name }));
const choose = (name: string) => fireEvent.press(screen.getByRole('menuitem', { name }));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
const open = (initialUrl: string) => renderRouter('./src/app', { initialUrl });
const isAt = (path: string) => waitFor(() => expect(screen).toHavePathname(path));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 3, 20, 16, 20) });
});

test('the first start: introduction, signing in, home, and still there the next time', async () => {
  await open('/');
  await isAt('/onboarding');
  expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
  for (let i = 0; i < 3; i++) await press('Next');
  await isAt('/sign-in');

  await press('Forgot password?');
  expect(screen.getByText('No password needed')).toBeOnTheScreen();
  await press('OK');
  await pass(500);

  await type('Username', 'sam');
  await type('Password', 'anything');
  await press('Sign in');
  await pass(700);
  await isAt('/');
  expect(screen.getByText('Hello, sam')).toBeOnTheScreen();
  expect(screen.getByText('Monday, 20 April')).toBeOnTheScreen();

  reopenDatabase();
  expect(readTable('user')?.username).toBe('sam');
});

test('from the cart to a delivered order', async () => {
  signInAs('sam');
  await open('/store/cart');

  await press('Proceed to Checkout');
  await isAt('/checkout');
  await fireEvent.press(screen.getByRole('radio', { name: 'Work, 8 Station Square, Amsterdam' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'When it arrives' }));
  await press('Place the order');
  await isAt('/orders/1043');
  expect(screen.getByText('Work, 8 Station Square, Amsterdam')).toBeOnTheScreen();
  expect(screen.getByText('$180.00')).toBeOnTheScreen();

  for (let i = 0; i < 3; i++) await press('Show the next step');
  expect(screen.getByLabelText(/^Delivered.*done$/)).toBeOnTheScreen();

  // Back goes home, not to the empty cart.
  await press('Back');
  await isAt('/');
  await fireEvent.press(screen.getByRole('tab', { name: 'Notifications' }));
  await isAt('/notifications');
  expect(button(/^News about your order, Order 1043 was delivered/)).toBeOnTheScreen();
});

test('without an address there is no order', async () => {
  await open('/addresses');
  await press('Remove Home');
  await press('Remove Work');
  expect(screen.getByText('No addresses')).toBeOnTheScreen();

  await press('Add an address');
  await press('Save');
  expect(await screen.findByText('Enter a city.')).toBeOnTheScreen();
  await type('Name, such as Home', 'Boat');
  await type('Street and number', '1 Harbour Road');
  await type('City', 'Rotterdam');
  await press('Save');
  await waitFor(() => expect(readTable('addresses')).toHaveLength(1));
  expect(screen.getByText('Boat')).toBeOnTheScreen();
});

test('a chat: reading, answering and sending a picture', async () => {
  await open('/contacts');
  await press(/^Alice Smith.*3 unread$/);
  await isAt('/chat/1');

  await type('Write a message…', 'On my way');
  await press('Send');
  expect(screen.getByText('On my way')).toBeOnTheScreen();
  const count = readTable('messages').length;
  await pass(2000);
  expect(readTable('messages')).toHaveLength(count + 1);

  await press('Send a picture');
  await press('Coast');
  expect(readTable('messages').at(-1)).toMatchObject({ scene: 'coast', fromMe: true });

  await press('Back');
  await isAt('/contacts');
  expect(screen.queryByRole('button', { name: /^Alice Smith.*unread/ })).toBeNull();
});

test('a voice message can be edited, undone, saved and sent on', async () => {
  await open('/chat/3');
  await press('Voice message, 0:34');
  await isAt('/recordings/chloe');
  await fireEvent(screen.getByTestId('waveform'), 'layout', {
    nativeEvent: { layout: { width: 375 } },
  });

  await choose('Undo');
  expect(screen.getByText('There is nothing to undo.')).toBeOnTheScreen();
  await press('Cut');
  expect(screen.getByText('Chloe Wu, 0:23')).toBeOnTheScreen();
  await choose('Undo');
  await press('Crop');
  expect(screen.getByText('Chloe Wu, 0:11')).toBeOnTheScreen();

  await choose('Save as a new recording');
  expect(readTable('recordings')).toHaveLength(4);
  await waitFor(() => expect(screen.getByText('Recording at 4:20 PM, 0:11')).toBeOnTheScreen());

  await choose('Send to someone');
  await press('Ben Okafor');
  expect(readTable('messages').at(-1)).toMatchObject({
    contactId: '2',
    recordingId: readTable('recordings')[0]?.id,
  });
});

test('the calendar: another day, a new event, searching and deleting', async () => {
  await open('/calendar');
  expect(screen.getByText('April 2026')).toBeOnTheScreen();
  expect(button('20 April, 2 events')).toBeSelected();

  await press('22 April');
  expect(screen.getByText('Nothing on Wed 22 April. Coming up:')).toBeOnTheScreen();
  await press('Add an event');
  await type('What is happening?', 'Haircut');
  await fireEvent.press(screen.getByRole('radio', { name: '3:00 PM' }));
  await press('Add');
  await pass(500);
  expect(button('22 April, 1 event')).toBeOnTheScreen();
  expect(button('Haircut, Wed 22 April, 3:00 PM')).toBeOnTheScreen();

  await press('Search');
  await type('Search events', 'hair');
  await press('Haircut, Wed 22 April, 3:00 PM');
  await press('Delete');
  await pass(500);
  expect(screen.getByText('No events found')).toBeOnTheScreen();
});

test('an accepted invitation is in the calendar', async () => {
  await open('/invitations');
  await press('Accept Dinner at Sara’s');
  await press('Decline Football in the park');
  expect(screen.getByText('You declined Football in the park.')).toBeOnTheScreen();
  await press('Accept Julia’s birthday');
  await press('Open the calendar');
  await isAt('/calendar');
  await press('25 April, 1 event');
  expect(button('Dinner at Sara’s, Sat 25 April, 7:30 PM')).toBeOnTheScreen();
});

test('writing a post, and saving and sharing one', async () => {
  signInAs('sam');
  await open('/feed/posts');
  await press('Write a post');
  await isAt('/feed/new-post');
  expect(button('Post')).toBeDisabled();
  await type('Your story', 'First swim of the year');
  await press('Mountain lake');
  await press('Post');
  await isAt('/feed/posts');
  expect(screen.getByText('First swim of the year')).toBeOnTheScreen();

  await fireEvent.press(screen.getAllByRole('button', { name: 'Share' })[2] as never);
  await press('Save to bookmarks');
  expect(readTable('posts').find(({ id }) => id === 'weekend')?.saved).toBe(true);
  await pass(500);
  await fireEvent.press(screen.getAllByRole('button', { name: 'Share' })[0] as never);
  await press('Hana Sato');
  expect(readTable('messages').at(-1)?.text).toContain('First swim of the year');
});

test('exercise and food change the charts', async () => {
  signInAs('sam');
  await open('/statistics');
  const minutes = () => screen.getByText(/ of 600 min$/).props.children as string;
  const before = Number.parseInt(minutes(), 10);

  await press('Add exercise');
  await fireEvent.press(screen.getByRole('radio', { name: 'Cycling' }));
  await press('5 minutes more');
  await press('Add to today');
  expect(Number.parseInt(minutes(), 10)).toBe(before + 35);

  await fireEvent.press(screen.getByRole('radio', { name: 'Food' }));
  await isAt('/statistics/food');
  await press('Add a meal');
  const meals = readTable('meals').length;
  await press('Noodles, 610 kilocalories');
  expect(readTable('meals')).toHaveLength(meals + 1);
});

test('doing a habit once more', async () => {
  signInAs('sam');
  await open('/progress');
  await press(/^Gym, \$700/);
  await press('I did it again');
  expect(screen.getByText('8 of 15 times this month, $100 each.')).toBeOnTheScreen();
});

test('changing the profile', async () => {
  signInAs('sam');
  await open('/profile');
  await type('Your full name', 'Sam Lee');
  await type('Email', 'not an address');
  await press('Save');
  expect(await screen.findByText('Enter an email address.')).toBeOnTheScreen();
  await type('Email', 'sam@example.com');
  await fireEvent.press(screen.getByRole('radio', { name: 'Picture 🦊' }));
  await press('Save');
  await isAt('/');
  expect(screen.getByText('Hello, Sam')).toBeOnTheScreen();
  expect(readTable('user')).toMatchObject({ emoji: '🦊', tone: 'carrot' });
});

test('reading an article to the end', async () => {
  await open('/reading');
  expect(screen.getByText('1 of 3 read')).toBeOnTheScreen();
  await link('Slow mornings, Why the first half hour decides the rest of the day. 3 min');
  await isAt('/reading/mornings');
  await press('Saved');
  await press('Done');
  await isAt('/reading');
  expect(screen.getByText('2 of 3 read')).toBeOnTheScreen();
  expect(readTable('articles')[0]).toMatchObject({ saved: false, read: true });
});

test.each(['/orders/9', '/recordings/none', '/chat/99', '/reading/none', '/nowhere'])(
  '%s says that it does not exist',
  async (path) => {
    await open(path);
    expect(screen.getByText(/^There is no such/)).toBeOnTheScreen();
  },
);

test('every link in the list of screens opens a page', async () => {
  signInAs('sam');
  await open('/screens');
  const names = screen
    .getAllByRole('button')
    .map((node) => node.props.accessibilityLabel as string)
    .filter((name) => name && name !== 'Back');
  expect(names.length).toBeGreaterThan(35);
  for (const name of names) {
    await press(name);
    expect(screen.queryByText(/^There is no such/)).toBeNull();
    expect(screen).not.toHavePathname('/screens');
    await act(async () => require('expo-router').router.dismissTo('/screens'));
    await isAt('/screens');
  }
});
