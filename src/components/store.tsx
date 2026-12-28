import { updateTable, useTable } from '@/db/database';
import {
  addToCart,
  type CartLine,
  removeFromCart,
  setQuantity,
  setSize,
  toggle,
} from '@/lib/store';

const changeCart = (change: (cart: CartLine[]) => CartLine[]) => updateTable('cart', change);

export const cartActions = {
  add: (productId: string, size: string) => changeCart((cart) => addToCart(cart, productId, size)),
  remove: (line: CartLine) => changeCart((cart) => removeFromCart(cart, line)),
  changeQuantity: (line: CartLine, quantity: number) =>
    changeCart((cart) => setQuantity(cart, line, quantity)),
  changeSize: (line: CartLine, size: string) => changeCart((cart) => setSize(cart, line, size)),
};

export const useCart = () => useTable('cart');

/** The ids of the liked products. */
export const useLikes = () => useTable('likedProducts');

export const toggleLike = (productId: string) =>
  updateTable('likedProducts', (likes) => toggle(likes, productId));
