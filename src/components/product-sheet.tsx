import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ProductArt } from '@/components/product-art';
import { useStore } from '@/components/store';
import { Button } from '@/components/ui/button';
import { Chips } from '@/components/ui/chips';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { formatPrice, type Product } from '@/lib/store';

export const sizeOptions = ({ sizes }: Product) => sizes.map((value) => ({ value, label: value }));

type ProductSheetProps = {
  /** The product to show, or null to close the sheet. */
  product: Product | null;
  onClose: () => void;
};

/** Choose a size and add the product to the cart. Not part of the design, which only has the lists. */
export function ProductSheet({ onClose, product }: ProductSheetProps) {
  // Keeps the product on the sheet while it slides away.
  const [shown, setShown] = useState(product);
  if (product && product !== shown) setShown(product);

  return (
    <Sheet accessibilityLabel={shown?.name ?? ''} onOpenChange={onClose} open={product !== null}>
      {/* The key forgets the size and the message of the last product. */}
      {shown ? <Content key={shown.id} onClose={onClose} product={shown} /> : null}
    </Sheet>
  );
}

function Content({ onClose, product }: { onClose: () => void; product: Product }) {
  const { add } = useStore();
  const [size, setSize] = useState(product.sizes[1] ?? '');
  const [added, setAdded] = useState(false);

  return (
    <View className="gap-6">
      <View className="flex-row items-center gap-5">
        <View aria-hidden className="h-[125px] w-[105px] rounded-card bg-picture">
          <ProductArt className="p-3" product={product} />
        </View>
        <View className="flex-1 gap-2">
          <Text variant="title">{product.name}</Text>
          <Text className="font-bold text-lg">{formatPrice(product.price)}</Text>
        </View>
      </View>
      <Chips
        accessibilityLabel="Size"
        onValueChange={(value) => {
          setSize(value);
          setAdded(false);
        }}
        options={sizeOptions(product)}
        value={size}
      />
      {added ? (
        <View className="gap-4">
          <Text accessibilityLiveRegion="polite" className="text-center text-primary">
            Added to your cart
          </Text>
          <Button
            onPress={() => {
              onClose();
              router.push('/store/cart');
            }}
          >
            Go to the cart
          </Button>
        </View>
      ) : (
        <Button
          onPress={() => {
            add(product.id, size);
            setAdded(true);
          }}
        >
          Add to cart
        </Button>
      )}
    </View>
  );
}
