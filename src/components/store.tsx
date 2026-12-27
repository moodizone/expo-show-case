import { createContext, type ReactNode, use, useMemo, useState } from 'react';

import {
  addToCart,
  type CartLine,
  removeFromCart,
  setQuantity,
  setSize,
  toggle,
} from '@/lib/store';

type Store = {
  cart: CartLine[];
  add: (productId: string, size: string) => void;
  remove: (line: CartLine) => void;
  changeQuantity: (line: CartLine, quantity: number) => void;
  changeSize: (line: CartLine, size: string) => void;
  /** Ids of the liked products. */
  likes: string[];
  toggleLike: (productId: string) => void;
};

/** Something to look at the first time the cart and the likes open. */
const FIRST_CART: CartLine[] = [
  { productId: 'red-hoodie', size: 'M', quantity: 1 },
  { productId: 'mint-hoodie', size: 'M', quantity: 1 },
];
const FIRST_LIKES = ['pink-hoodie', 'red-hoodie'];

const StoreContext = createContext<Store | null>(null);

/** The cart and the liked products. Forgotten when the app closes. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState(FIRST_CART);
  const [likes, setLikes] = useState(FIRST_LIKES);

  const store = useMemo<Store>(
    () => ({
      cart,
      add: (productId, size) => setCart((current) => addToCart(current, productId, size)),
      remove: (line) => setCart((current) => removeFromCart(current, line)),
      changeQuantity: (line, quantity) =>
        setCart((current) => setQuantity(current, line, quantity)),
      changeSize: (line, size) => setCart((current) => setSize(current, line, size)),
      likes,
      toggleLike: (productId) => setLikes((current) => toggle(current, productId)),
    }),
    [cart, likes],
  );

  return <StoreContext value={store}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore needs a StoreProvider above it.');
  return store;
}
