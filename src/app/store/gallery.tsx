import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { ProductGrid } from '@/components/product-grid';
import { ProductSheet } from '@/components/product-sheet';
import { useStore } from '@/components/store';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Chips } from '@/components/ui/chips';
import { Text } from '@/components/ui/text';
import { filterProducts, PRODUCTS, type Product } from '@/lib/store';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'party', label: 'Party', icon: '🎉' },
  { value: 'camping', label: 'Camping', icon: '🏕️' },
  { value: 'beach', label: 'Beach', icon: '🏖️' },
  { value: 'liked', label: 'Liked', icon: '❤️' },
] as const;

type Filter = (typeof FILTERS)[number]['value'];

/** Every product. The Likes tab opens it with `?filter=liked`. */
export default function StoreGallery() {
  const params = useLocalSearchParams<{ filter?: string }>();
  const filter: Filter = FILTERS.find(({ value }) => value === params.filter)?.value ?? 'all';
  const { likes } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const tabBarSpace = useTabBarSpace();
  const products = filterProducts(PRODUCTS, filter, likes);

  return (
    <TabScreen
      tab={filter === 'liked' ? 'likes' : 'home'}
      tabs={['likes', 'home', 'contacts', 'notifications', 'cart']}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View>
          <Chips
            accessibilityLabel="Filter"
            contentContainerClassName="px-7 pt-6 pb-8"
            onValueChange={(value) => router.setParams({ filter: value })}
            options={[...FILTERS]}
            value={filter}
          />
        </View>
        <View className="px-7">
          {products.length > 0 ? (
            <ProductGrid onProductPress={setProduct} products={products} />
          ) : (
            <Text className="pt-6 text-center text-muted-foreground">
              Nothing here yet. Press the heart on a product to keep it here.
            </Text>
          )}
        </View>
      </ScrollView>
      <ProductSheet onClose={() => setProduct(null)} product={product} />
    </TabScreen>
  );
}
