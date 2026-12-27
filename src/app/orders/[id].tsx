import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Page } from '@/components/page';
import { ProductArt } from '@/components/product-art';
import { cartActions } from '@/components/store';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Steps } from '@/components/ui/steps';
import { Text } from '@/components/ui/text';
import { advanceOrder } from '@/db/actions';
import { useTable } from '@/db/database';
import { longTime } from '@/lib/dates';
import { ORDER_STEPS, STATUS } from '@/lib/orders';
import { formatPrice, PRODUCTS } from '@/lib/store';

export default function OrderPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useTable('orders').find((item) => item.id === id);
  if (!order) return <NotFound what="order" />;

  const orderAgain = () => {
    for (const { productId, quantity, size } of order.lines) {
      for (let i = 0; i < quantity; i++) cartActions.add(productId, size);
    }
    router.push('/store/cart');
  };

  return (
    <Page
      footer={
        order.status === 'delivered' ? (
          <Button onPress={orderAgain}>Order again</Button>
        ) : (
          <Button onPress={() => advanceOrder(id)} variant="secondary">
            Show the next step
          </Button>
        )
      }
      title={`Order ${id}`}
    >
      <View className="gap-5">
        <Card>
          <Steps
            current={ORDER_STEPS.indexOf(order.status)}
            items={ORDER_STEPS.map((step) => ({
              title: STATUS[step].title,
              description: step === 'placed' ? longTime(order.createdAt) : STATUS[step].description,
            }))}
          />
        </Card>
        <Card className="gap-4">
          {order.lines.map(({ price, productId, quantity, size }) => {
            const product = PRODUCTS.find((item) => item.id === productId);
            if (!product) return null;
            return (
              <View className="flex-row items-center gap-4" key={`${productId}-${size}`}>
                <View className="h-16 w-16 overflow-hidden rounded-lg bg-inset">
                  <ProductArt className="p-2" product={product} />
                </View>
                <View className="flex-1 gap-0.5">
                  <Text variant="label">{product.name}</Text>
                  <Text className="text-muted-foreground" variant="small">
                    {`${quantity} × size ${size}`}
                  </Text>
                </View>
                <Text>{formatPrice(price * quantity, { cents: true })}</Text>
              </View>
            );
          })}
          <View className="flex-row justify-between border-border border-t pt-4">
            <Text variant="label">Total</Text>
            <Text variant="label">{formatPrice(order.total, { cents: true })}</Text>
          </View>
        </Card>
        <Card className="gap-4">
          <Detail label="Address" value={order.address} />
          <Detail label="Payment" value={order.payment} />
        </Card>
      </View>
    </Page>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View accessible className="gap-1">
      <Text className="text-muted-foreground" variant="small">
        {label}
      </Text>
      <Text>{value}</Text>
    </View>
  );
}
