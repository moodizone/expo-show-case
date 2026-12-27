import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { TruckIcon } from '@/components/app-icons';
import { ProductArt } from '@/components/product-art';
import { sizeOptions } from '@/components/product-sheet';
import { cartActions, useCart } from '@/components/store';
import { Button } from '@/components/ui/button';
import { CartItem } from '@/components/ui/cart-item';
import { CartSummary } from '@/components/ui/cart-summary';
import { Chips } from '@/components/ui/chips';
import { Sheet } from '@/components/ui/sheet';
import { Stepper } from '@/components/ui/stepper';
import { Text } from '@/components/ui/text';
import { type CartLine, cartTotal, formatPrice, MAX_QUANTITY, PRODUCTS } from '@/lib/store';

const lineKey = ({ productId, size }: CartLine) => `${productId}-${size}`;
const findProduct = (line: CartLine) => PRODUCTS.find(({ id }) => id === line.productId);

export default function Cart() {
  const cart = useCart();
  const insets = useSafeAreaInsets();
  const [edited, setEdited] = useState<CartLine | null>(null);

  return (
    <View className="flex-1 bg-background bg-linear-to-br from-background to-background-end">
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <ScrollView contentContainerClassName="pt-[50px] pb-8">
          <Text className="mb-5 px-[31px]" variant="display">
            Cart
          </Text>
          {cart.length > 0 ? (
            <>
              <View className="gap-8 px-7">
                {cart.map((line) => {
                  const product = findProduct(line);
                  if (!product) return null;
                  return (
                    <CartItem
                      image={<ProductArt className="p-3" product={product} />}
                      key={lineKey(line)}
                      name={product.name}
                      onOptionPress={() => setEdited(line)}
                      onQuantityPress={() => setEdited(line)}
                      option={line.size}
                      optionLabel={`Size ${line.size}, change ${product.name}`}
                      price={formatPrice(product.price, { cents: true })}
                      quantity={line.quantity}
                      quantityLabel={`Quantity ${line.quantity}, change ${product.name}`}
                    />
                  );
                })}
              </View>
              <CartSummary
                className="px-7 pt-12"
                delivery="FREE"
                deliveryIcon={TruckIcon}
                total={formatPrice(cartTotal(cart, PRODUCTS), { cents: true })}
              />
              <View className="ms-[151px] mt-[17px] h-px bg-border" />
            </>
          ) : (
            <Text className="px-7 pt-6 text-muted-foreground">Your cart is empty.</Text>
          )}
        </ScrollView>
      </SafeAreaView>
      <View
        className="rounded-t-card bg-card px-[30px] pt-6 shadow-card"
        style={{ paddingBottom: insets.bottom + 20 }}
      >
        {cart.length > 0 ? (
          <Button onPress={() => router.push('/checkout')}>Proceed to Checkout</Button>
        ) : (
          <Button onPress={() => router.dismissTo('/store')}>Go to the store</Button>
        )}
      </View>

      <LineSheet line={edited} onChange={setEdited} />
    </View>
  );
}

type LineSheetProps = { line: CartLine | null; onChange: (line: CartLine | null) => void };

/** Changes one row of the cart. The design has no way to do this. */
function LineSheet({ line, onChange }: LineSheetProps) {
  const cart = useCart();
  // Keeps the row on the sheet while it slides away.
  const [shown, setShown] = useState(line);
  if (line && line !== shown) setShown(line);

  const product = shown && findProduct(shown);
  const quantity =
    cart.find((item) => shown && lineKey(item) === lineKey(shown))?.quantity ??
    shown?.quantity ??
    1;

  return (
    <Sheet
      accessibilityLabel={product?.name ?? ''}
      onOpenChange={() => onChange(null)}
      open={line !== null}
    >
      {product && shown ? (
        <View className="gap-6">
          <Text variant="title">{product.name}</Text>
          <View className="flex-row items-center justify-between">
            <Text>Quantity</Text>
            <Stepper
              max={MAX_QUANTITY}
              min={1}
              onValueChange={(value) => cartActions.changeQuantity(shown, value)}
              value={quantity}
            />
          </View>
          <Chips
            accessibilityLabel="Size"
            onValueChange={(size) => {
              cartActions.changeSize(shown, size);
              onChange({ ...shown, size });
            }}
            options={sizeOptions(product)}
            value={shown.size}
          />
          <View className="gap-3">
            <Button onPress={() => onChange(null)}>Done</Button>
            <Button
              onPress={() => {
                cartActions.remove(shown);
                onChange(null);
              }}
              variant="ghost"
            >
              Remove from the cart
            </Button>
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}
