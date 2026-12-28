import { act, fireEvent, screen, waitFor, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { signInAs } from '@/db/actions';
import { readTable } from '@/db/database';

const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
/** The screen behind the sheet has a Next button too. */
const pressNextInSheet = () =>
  fireEvent.press(
    within(screen.getByLabelText('Enter the code')).getByRole('button', { name: 'Next' }),
  );
const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 3, 20, 16, 20) });
});

test('signing up from the name to the home screen', async () => {
  await renderRouter('./src/app', { initialUrl: '/sign-up' });

  // Nothing filled in: stays here and says why.
  await press('Next');
  expect(await screen.findAllByText('Use at least 3 characters.')).toHaveLength(2);
  expect(screen).toHavePathname('/sign-up');

  await type('Your full name', 'Sam Lee');
  await type('Username', 'sam');
  await press('Next');
  await waitFor(() => expect(screen).toHavePathname('/sign-up/password'));
  expect(screen.getByText('Sam Lee')).toBeOnTheScreen();

  await type('Create password', 'longenough1');
  await type('Repeat your password', 'longenough2');
  await press('Next');
  expect(await screen.findByText('The passwords are not the same.')).toBeOnTheScreen();
  await type('Repeat your password', 'longenough1');
  await press('Next');
  await waitFor(() => expect(screen).toHavePathname('/sign-up/phone'));

  await type('Phone number', '20 666 13 13');
  await press('Next');
  await waitFor(() => expect(screen.getByLabelText('Verification code')).toBeOnTheScreen());

  // The "SMS" takes a moment to arrive.
  expect(screen.queryByRole('button', { name: 'Paste 0349 from SMS' })).toBeNull();
  await pass(1600);
  expect(screen.getByRole('button', { name: 'Paste 0349 from SMS' })).toBeOnTheScreen();

  // A wrong code.
  await type('Verification code', '1111');
  await pressNextInSheet();
  await pass(500);
  expect(screen.getByText('That code is not right. Please try again.')).toBeOnTheScreen();

  await type('Verification code', '');
  await press('Paste 0349 from SMS');
  await pressNextInSheet();
  await pass(500);
  await waitFor(() => expect(screen).toHavePathname('/sign-up/face-id'));

  await press('Next');
  await pass(2000);
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(screen.getByText('Hello, Sam')).toBeOnTheScreen();
});

test('closing the Face ID prompt cancels the scan', async () => {
  await renderRouter('./src/app', { initialUrl: '/sign-up/face-id' });

  await press('Scan your face');
  await pass(500);
  await press('Close');
  await pass(3000);
  expect(screen).toHavePathname('/sign-up/face-id');

  await press('Skip Face ID');
  await waitFor(() => expect(screen).toHavePathname('/'));
});

test('signing in', async () => {
  await renderRouter('./src/app', { initialUrl: '/sign-in' });

  await press('Sign in');
  expect(await screen.findByText('Enter your username.')).toBeOnTheScreen();

  await type('Username', 'austin');
  await type('Password', 'anything');
  await press('Sign in');
  await pass(700);
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(screen.getByText('Hello, austin')).toBeOnTheScreen();
});

test('onboarding ends at sign in', async () => {
  await renderRouter('./src/app', { initialUrl: '/onboarding' });

  await press('Next');
  await press('Next');
  expect(screen).toHavePathname('/onboarding');
  await press('Next');
  await waitFor(() => expect(screen).toHavePathname('/sign-in'));
});

test('searching and sorting contacts', async () => {
  await renderRouter('./src/app', { initialUrl: '/contacts' });
  const firstRow = () => screen.getAllByRole('button', { name: /, / })[0];

  expect(firstRow()).toHaveAccessibleName(
    'Alice Smith, Great. I will have a look at the trains, 3:22 PM, 3 unread',
  );

  await press('Sort');
  await fireEvent.press(screen.getByRole('radio', { name: 'Sort by last name' }));
  expect(firstRow()).toHaveAccessibleName(/^Sara Ahmadi/);

  await type('Search', 'be');
  expect(firstRow()).toHaveAccessibleName(/^Ben Okafor/);

  await type('Search', 'nobody');
  expect(screen.getByText('No contacts found')).toBeOnTheScreen();
});

test('the side menu opens other screens, and has the gallery behind it', async () => {
  await renderRouter('./src/app', { initialUrl: '/menu' });

  await fireEvent.press(screen.getByRole('menuitem', { name: 'Payment' }));
  await waitFor(() => expect(screen).toHavePathname('/payment'));
  await press('Back');
  await waitFor(() => expect(screen).toHavePathname('/menu'));

  await fireEvent.press(screen.getByRole('radio', { name: 'Camping' }));
  expect(screen.getByRole('button', { name: 'When you wake up' })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Out in the sun' })).toBeNull();

  await press('Open the menu');
  await fireEvent.press(screen.getByRole('menuitem', { name: 'Settings' }));
  await waitFor(() => expect(screen).toHavePathname('/settings'));
});

test('settings can be switched, and lead back home', async () => {
  signInAs('sam');
  await renderRouter('./src/app', { initialUrl: '/settings' });

  const notifications = () => screen.getByRole('switch', { name: 'Notifications' });
  expect(notifications()).toBeChecked();
  await fireEvent.press(notifications());
  expect(notifications()).not.toBeChecked();
  await fireEvent.press(screen.getByRole('switch', { name: 'Dark theme' }));
  expect(readTable('settings')).toMatchObject({ notifications: false, theme: 'dark' });

  await press('Bookmarks');
  await waitFor(() => expect(screen).toHavePathname('/bookmarks'));
  await press('Back');

  await fireEvent.press(screen.getByRole('tab', { name: 'Home' }));
  await waitFor(() => expect(screen).toHavePathname('/'));
});
