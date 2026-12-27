import {
  addToCart,
  type CartLine,
  cartCount,
  cartTotal,
  filterProducts,
  formatPrice,
  MAX_QUANTITY,
  PRODUCTS,
  type Product,
  removeFromCart,
  setQuantity,
  setSize,
  toggle,
} from '@/lib/store';

const product = (id: string, price: number, categories: Product['categories'] = []): Product => ({
  id,
  name: id,
  price,
  garment: 'shirt',
  color: '',
  shade: '',
  categories,
  sizes: ['S', 'M'],
});

const products = [
  product('hat', 1999, ['men', 'hot']),
  product('coat', 12000, ['women']),
  product('belt', 1001, ['men']),
];
const line = (productId: string, size = 'M', quantity = 1): CartLine => ({
  productId,
  size,
  quantity,
});

describe('filtering', () => {
  const ids = (...args: [Parameters<typeof filterProducts>[1], string[]?]) =>
    filterProducts(products, args[0], args[1] ?? []).map(({ id }) => id);

  test('by category', () => {
    expect(ids('all')).toEqual(['hat', 'coat', 'belt']);
    expect(ids('men')).toEqual(['hat', 'belt']);
    expect(ids('beach')).toEqual([]);
  });

  test('by likes, in the order of the store', () => {
    expect(ids('liked')).toEqual([]);
    expect(ids('liked', ['belt', 'hat', 'gone'])).toEqual(['hat', 'belt']);
  });

  test('every real category has products', () => {
    for (const category of ['hot', 'women', 'men', 'shoes', 'party', 'camping', 'beach'] as const) {
      expect(filterProducts(PRODUCTS, category, [])).not.toHaveLength(0);
    }
  });
});

test('liking turns on and off', () => {
  expect(toggle(['a'], 'b')).toEqual(['a', 'b']);
  expect(toggle(['a', 'b'], 'a')).toEqual(['b']);
});

describe('the cart', () => {
  test('counts the same product and size together, and other sizes apart', () => {
    let cart = addToCart([], 'hat', 'M');
    cart = addToCart(cart, 'hat', 'M');
    cart = addToCart(cart, 'hat', 'S');

    expect(cart).toEqual([line('hat', 'M', 2), line('hat', 'S', 1)]);
    expect(cartCount(cart)).toBe(3);
  });

  test('keeps the quantity between 1 and the maximum', () => {
    const cart = [line('hat')];

    expect(setQuantity(cart, line('hat'), 0)).toEqual([line('hat', 'M', 1)]);
    expect(setQuantity(cart, line('hat'), 99)).toEqual([line('hat', 'M', MAX_QUANTITY)]);
    expect(addToCart([line('hat', 'M', MAX_QUANTITY)], 'hat', 'M')).toEqual([
      line('hat', 'M', MAX_QUANTITY),
    ]);
  });

  test('changes a size', () => {
    const cart = [line('hat', 'S', 2), line('coat')];

    expect(setSize(cart, line('hat', 'S'), 'M')).toEqual([line('hat', 'M', 2), line('coat')]);
    expect(setSize(cart, line('hat', 'S'), 'S')).toEqual(cart);
  });

  test('joins two rows that get the same size', () => {
    const cart = [line('hat', 'S', 2), line('coat', 'M', 1), line('hat', 'M', 3)];

    expect(setSize(cart, line('hat', 'S'), 'M')).toEqual([line('hat', 'M', 5), line('coat')]);
  });

  test('removes only the chosen row', () => {
    expect(removeFromCart([line('hat', 'S'), line('hat', 'M')], line('hat', 'S'))).toEqual([
      line('hat', 'M'),
    ]);
  });

  test('adds up without rounding errors, and ignores products that are gone', () => {
    const cart = [line('hat', 'M', 3), line('belt', 'S', 1), line('gone')];

    expect(cartTotal(cart, products)).toBe(6998);
    expect(cartTotal([], products)).toBe(0);
  });
});

test('formats prices', () => {
  expect(formatPrice(12000)).toBe('$120');
  expect(formatPrice(7550)).toBe('$75.50');
  expect(formatPrice(12000, { cents: true })).toBe('$120.00');
  expect(formatPrice(0, { cents: true })).toBe('$0.00');
});
