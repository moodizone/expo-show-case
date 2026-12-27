import { router } from 'expo-router';
import { View } from 'react-native';

import { Page } from '@/components/page';
import { ProductArt } from '@/components/product-art';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ListRow } from '@/components/ui/list-row';
import { useTable } from '@/db/database';
import { longTime } from '@/lib/dates';
import { STATUS } from '@/lib/orders';
import { formatPrice, PRODUCTS } from '@/lib/store';

export default function Orders() {
  const orders = useTable('orders');

  return (
    <Page padded={false} title="Orders">
      {orders.length === 0 ? (
        <EmptyState
          description="Everything you order shows up here."
          image="🛍️"
          title="No orders yet"
        >
          <Button onPress={() => router.push('/store')}>Go to the store</Button>
        </EmptyState>
      ) : null}
      <View className="bg-card">
        {orders.map(({ createdAt, id, lines, status, total }, i) => {
          const product = PRODUCTS.find((item) => item.id === lines[0]?.productId);
          return (
            <ListRow
              description={`${longTime(createdAt)}\n${STATUS[status].title}, ${formatPrice(total, { cents: true })}`}
              key={id}
              onPress={() => router.push(`/orders/${id}`)}
              separator={i < orders.length - 1 ? 'title' : undefined}
              startSlot={
                <View className="h-14 w-14 overflow-hidden rounded-lg bg-inset">
                  {product ? <ProductArt className="p-2" product={product} /> : null}
                </View>
              }
              title={`Order ${id}`}
            />
          );
        })}
      </View>
    </Page>
  );
}
