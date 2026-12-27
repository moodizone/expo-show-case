import { View } from 'react-native';

import { ProductArt } from '@/components/product-art';
import { useStore } from '@/components/store';
import { ProductCard } from '@/components/ui/product-card';
import { formatPrice, type Product } from '@/lib/store';

type ProductGridProps = { products: Product[]; onProductPress: (product: Product) => void };

/** Products in two columns, each with a heart. */
export function ProductGrid({ onProductPress, products }: ProductGridProps) {
  const { likes, toggleLike } = useStore();

  return (
    <View className="flex-row flex-wrap justify-between gap-y-[30px]">
      {products.map((product) => (
        // Leaves 19 between the columns on a phone as wide as the design's.
        <View className="w-[47%]" key={product.id}>
          <ProductCard
            image={<ProductArt className="px-3 pt-5 pb-9" product={product} />}
            liked={likes.includes(product.id)}
            name={product.name}
            onLikedChange={() => toggleLike(product.id)}
            onPress={() => onProductPress(product)}
            price={formatPrice(product.price)}
          />
        </View>
      ))}
    </View>
  );
}
