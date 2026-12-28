import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import { signInAs } from '@/db/actions';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = (name: string | RegExp) => fireEvent.press(button(name));
const choose = (name: string) => fireEvent.press(screen.getByRole('radio', { name }));
const openTab = (name: string) => fireEvent.press(screen.getByRole('tab', { name }));
const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
const products = () =>
  screen.queryAllByRole('button', { name: /, \$/ }).map((node) => node.props.accessibilityLabel);

beforeEach(() => {
  jest.useFakeTimers();
  signInAs('sam');
});

test('choosing a category in the store', async () => {
  await renderRouter('./src/app', { initialUrl: '/store' });
  expect(products()[0]).toBe('Soft pink hoodie, $120');

  await choose('Shoes');
  expect(products()).toEqual(['Running shoes, $89', 'Canvas shoes, $54']);

  await press('See all products');
  await waitFor(() => expect(screen).toHavePathname('/store/gallery'));
});

test('filtering the gallery, and keeping likes', async () => {
  await renderRouter('./src/app', { initialUrl: '/store/gallery' });
  expect(products()).toHaveLength(8);

  await choose('Beach');
  expect(products()).toEqual(['Summer dress, $75.50', 'Blue T-shirt, $35', 'Canvas shoes, $54']);
  await press('Like Blue T-shirt');

  await openTab('Likes');
  expect(products()).toEqual(['Soft pink hoodie, $120', 'Red hoodie, $90', 'Blue T-shirt, $35']);

  for (const name of ['Soft pink hoodie', 'Red hoodie', 'Blue T-shirt'])
    await press(`Like ${name}`);
  expect(products()).toEqual([]);
  expect(screen.getByText(/^Nothing here yet/)).toBeOnTheScreen();
});

test('adding to the cart, changing it and removing everything', async () => {
  await renderRouter('./src/app', { initialUrl: '/store/gallery' });
  expect(screen.getByRole('tab', { name: 'Cart, 2 items' })).toBeOnTheScreen();

  await press('Summer dress, $75.50');
  await choose('L');
  await press('Add to cart');
  expect(screen.getByRole('tab', { name: 'Cart, 3 items', hidden: true })).toBeTruthy();
  await press('Go to the cart');
  await waitFor(() => expect(screen).toHavePathname('/store/cart'));
  await pass(500);
  expect(screen.getByText('$255.50')).toBeOnTheScreen();

  // Two of them.
  await press('Quantity 1, change Summer dress');
  expect(button('One less')).toBeDisabled();
  await press('One more');
  await press('Done');
  await pass(500);
  expect(screen.getByText('$331.00')).toBeOnTheScreen();

  await press('Size L, change Summer dress');
  await choose('S');
  await press('Done');
  await pass(500);
  expect(button('Size S, change Summer dress')).toBeOnTheScreen();
  expect(button('Quantity 2, change Summer dress')).toBeOnTheScreen();

  for (const [name, total] of [
    ['Summer dress', '$180.00'],
    ['Red hoodie', '$90.00'],
  ]) {
    await press(new RegExp(`^Quantity .*${name}`));
    await press('Remove from the cart');
    await pass(500);
    expect(screen.getAllByText(total as string).length).toBeGreaterThan(0);
  }
  await press(/^Quantity .*Mint hoodie/);
  await press('Remove from the cart');
  await pass(500);
  expect(screen.getByText('Your cart is empty.')).toBeOnTheScreen();

  await press('Go to the store');
  await waitFor(() => expect(screen).toHavePathname('/store'));
});

test('the tabs do not pile up screens', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await fireEvent.press(screen.getByRole('link', { name: 'Store' }));
  await press('See all products');
  await waitFor(() => expect(screen).toHavePathname('/store/gallery'));

  await openTab('Likes');
  expect(products()).toHaveLength(2);
  await choose('All');
  await openTab('Likes');
  expect(products()).toHaveLength(2);
  await openTab('Cart, 2 items');
  await waitFor(() => expect(screen).toHavePathname('/store/cart'));

  for (const path of ['/store/gallery', '/store', '/']) {
    await act(async () => router.back());
    expect(screen).toHavePathname(path);
  }
  expect(router.canGoBack()).toBe(false);
});
