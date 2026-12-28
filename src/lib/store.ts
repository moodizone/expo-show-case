export type Garment = 'hoodie' | 'shirt' | 'dress' | 'shoe';

export type Category = 'hot' | 'women' | 'men' | 'shoes' | 'party' | 'camping' | 'beach';

export type Product = {
  id: string;
  name: string;
  /** In cents, so that adding prices up never leaves rounding errors. */
  price: number;
  garment: Garment;
  color: string;
  /** For the parts of the drawing in the shade. */
  shade: string;
  categories: Category[];
  sizes: string[];
};

/** One row of the cart. The same product in another size is another row. */
export type CartLine = { productId: string; size: string; quantity: number };

export const MAX_QUANTITY = 10;

/** `all` and `liked` are filters too, but not something a product has. */
export function filterProducts(
  products: Product[],
  filter: Category | 'all' | 'liked',
  likes: string[],
) {
  if (filter === 'all') return products;
  if (filter === 'liked') return products.filter(({ id }) => likes.includes(id));
  return products.filter(({ categories }) => categories.includes(filter));
}

/** Adds an item to a list, or takes it out if it is already there. */
export function toggle<Item>(list: Item[], item: Item) {
  return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
}

const isSameLine = (a: CartLine, b: Pick<CartLine, 'productId' | 'size'>) =>
  a.productId === b.productId && a.size === b.size;

const clamp = (quantity: number) => Math.min(Math.max(quantity, 1), MAX_QUANTITY);

export function addToCart(cart: CartLine[], productId: string, size: string): CartLine[] {
  const added = { productId, size, quantity: 1 };
  if (!cart.some((line) => isSameLine(line, added))) return [...cart, added];
  return cart.map((line) =>
    isSameLine(line, added) ? { ...line, quantity: clamp(line.quantity + 1) } : line,
  );
}

export function removeFromCart(cart: CartLine[], removed: CartLine) {
  return cart.filter((line) => !isSameLine(line, removed));
}

export function setQuantity(cart: CartLine[], changed: CartLine, quantity: number): CartLine[] {
  return cart.map((line) =>
    isSameLine(line, changed) ? { ...line, quantity: clamp(quantity) } : line,
  );
}

/** Changes the size of a row. If the cart already has that size, the two rows become one. */
export function setSize(cart: CartLine[], changed: CartLine, size: string): CartLine[] {
  if (changed.size === size) return cart;
  const target = { productId: changed.productId, size };
  const existing = cart.find((line) => isSameLine(line, target));

  return cart
    .filter((line) => line !== existing)
    .map((line) =>
      isSameLine(line, changed)
        ? { ...line, size, quantity: clamp(line.quantity + (existing?.quantity ?? 0)) }
        : line,
    );
}

export function cartCount(cart: CartLine[]) {
  return cart.reduce((count, line) => count + line.quantity, 0);
}

export function cartTotal(cart: CartLine[], products: Product[]) {
  return cart.reduce((total, line) => {
    const product = products.find(({ id }) => id === line.productId);
    return total + (product?.price ?? 0) * line.quantity;
  }, 0);
}

/** "$120" in the store, or "$120.00" with `cents`. Prices that are not whole always show cents. */
export function formatPrice(price: number, { cents = false } = {}) {
  return `$${(price / 100).toFixed(cents || price % 100 !== 0 ? 2 : 0)}`;
}

const CLOTHES = ['S', 'M', 'L', 'XL'];
const SHOES = ['38', '40', '42', '44'];

/** Made-up products. */
export const PRODUCTS: Product[] = [
  {
    id: 'pink-hoodie',
    name: 'Soft pink hoodie',
    price: 12000,
    garment: 'hoodie',
    color: '#f4a6cf',
    shade: '#dd86b6',
    categories: ['hot', 'women', 'camping'],
    sizes: CLOTHES,
  },
  {
    id: 'mint-hoodie',
    name: 'Mint hoodie',
    price: 9000,
    garment: 'hoodie',
    color: '#93e6d6',
    shade: '#6accba',
    categories: ['hot', 'women', 'men', 'camping'],
    sizes: CLOTHES,
  },
  {
    id: 'red-hoodie',
    name: 'Red hoodie',
    price: 9000,
    garment: 'hoodie',
    color: '#d8432f',
    shade: '#ab2f20',
    categories: ['hot', 'women', 'men', 'party'],
    sizes: CLOTHES,
  },
  {
    id: 'sun-dress',
    name: 'Summer dress',
    price: 7550,
    garment: 'dress',
    color: '#f8d14e',
    shade: '#dcae2b',
    categories: ['hot', 'women', 'party', 'beach'],
    sizes: CLOTHES,
  },
  {
    id: 'blue-shirt',
    name: 'Blue T-shirt',
    price: 3500,
    garment: 'shirt',
    color: '#5aa7f0',
    shade: '#3b86d1',
    categories: ['men', 'beach'],
    sizes: CLOTHES,
  },
  {
    id: 'black-hoodie',
    name: 'Black hoodie',
    price: 11000,
    garment: 'hoodie',
    color: '#3f4650',
    shade: '#262b33',
    categories: ['men', 'party'],
    sizes: CLOTHES,
  },
  {
    id: 'running-shoes',
    name: 'Running shoes',
    price: 8900,
    garment: 'shoe',
    color: '#ff575f',
    shade: '#d63c45',
    categories: ['hot', 'women', 'men', 'shoes', 'camping'],
    sizes: SHOES,
  },
  {
    id: 'canvas-shoes',
    name: 'Canvas shoes',
    price: 5400,
    garment: 'shoe',
    color: '#755fe2',
    shade: '#5844bd',
    categories: ['women', 'men', 'shoes', 'party', 'beach'],
    sizes: SHOES,
  },
];
