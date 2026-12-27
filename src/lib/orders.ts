import type { OrderStatus } from '@/db/types';

/** From the first step to the last. */
export const ORDER_STEPS: OrderStatus[] = ['placed', 'packed', 'shipped', 'delivered'];

export const STATUS: Record<OrderStatus, { title: string; description: string }> = {
  placed: { title: 'Order placed', description: 'We have received it' },
  packed: { title: 'Packed', description: 'Ready to leave the store' },
  shipped: { title: 'On its way', description: 'With the delivery service' },
  delivered: { title: 'Delivered', description: 'Enjoy!' },
};
