import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CardIcon, HomeIcon, TruckIcon } from '@/components/app-icons';
import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { IconTile } from '@/components/ui/icon-tile';
import { RadioList } from '@/components/ui/radio-list';
import { Text } from '@/components/ui/text';
import { placeOrder } from '@/db/actions';
import { useTable } from '@/db/database';
import { cartCount, cartTotal, formatPrice, PRODUCTS } from '@/lib/store';

const ON_DELIVERY = 'on-delivery';

export default function Checkout() {
  const cart = useTable('cart');
  const addresses = useTable('addresses');
  const cards = useTable('cards');
  const [addressId, setAddressId] = useState(addresses[0]?.id);
  const [paymentId, setPaymentId] = useState(cards[0]?.id ?? ON_DELIVERY);
  // The chosen one may have been removed on its own page in the meantime.
  const address = addresses.find(({ id }) => id === addressId) ?? addresses[0];
  const card = cards.find(({ id }) => id === paymentId);
  const count = cartCount(cart);

  if (count === 0) {
    return (
      <Page title="Checkout">
        <EmptyState description="Put something in it first." image="🛒" title="Your cart is empty">
          <Button onPress={() => router.dismissTo('/store')}>Go to the store</Button>
        </EmptyState>
      </Page>
    );
  }

  const order = () => {
    if (!address) return;
    const { id } = placeOrder({
      address: `${address.label}, ${address.street}, ${address.city}`,
      payment: card ? `Card ending in ${card.last4}` : 'When it arrives',
    });
    // The cart is empty now, so Back from the order goes home instead.
    router.dismissTo('/');
    router.push(`/orders/${id}`);
  };

  return (
    <Page
      footer={
        <View className="gap-4">
          <View className="flex-row justify-between">
            <Text className="text-muted-foreground">
              {`${count} ${count === 1 ? 'item' : 'items'}, free delivery`}
            </Text>
            <Text variant="title">{formatPrice(cartTotal(cart, PRODUCTS), { cents: true })}</Text>
          </View>
          <Button className="disabled:opacity-50" disabled={!address} onPress={order}>
            Place the order
          </Button>
        </View>
      }
      title="Checkout"
    >
      <Text accessibilityRole="header" className="mb-3" variant="title">
        Where to?
      </Text>
      <RadioList
        accessibilityLabel="Address"
        onValueChange={setAddressId}
        options={addresses.map(({ city, id, label, street }) => ({
          value: id,
          label,
          description: `${street}, ${city}`,
          startSlot: <IconTile icon={HomeIcon} />,
        }))}
        value={address?.id}
      />
      <Button onPress={() => router.push('/addresses')} size="sm" variant="ghost">
        {address ? 'Change addresses' : 'Add an address first'}
      </Button>

      <Text accessibilityRole="header" className="mt-5 mb-3" variant="title">
        How do you pay?
      </Text>
      <RadioList
        accessibilityLabel="Payment"
        onValueChange={setPaymentId}
        options={[
          ...cards.map(({ id, last4, name, tone }) => ({
            value: id,
            label: name,
            description: `Ending in ${last4}`,
            startSlot: <IconTile icon={CardIcon} tone={tone} />,
          })),
          {
            value: ON_DELIVERY,
            label: 'When it arrives',
            startSlot: <IconTile icon={TruckIcon} tone="carrot" />,
          },
        ]}
        value={card?.id ?? ON_DELIVERY}
      />
      <Text className="mt-4 text-center text-muted-foreground" variant="small">
        This is a demo: nothing is paid and nothing is sent.
      </Text>
    </Page>
  );
}
