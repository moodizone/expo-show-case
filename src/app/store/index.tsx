import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { ProductArt } from '@/components/product-art';
import { ProductGrid } from '@/components/product-grid';
import { ProductSheet } from '@/components/product-sheet';
import { useStore } from '@/components/store';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Button } from '@/components/ui/button';
import { type ChipOption, Chips } from '@/components/ui/chips';
import { ProductBanner } from '@/components/ui/product-banner';
import { type Category, filterProducts, formatPrice, PRODUCTS, type Product } from '@/lib/store';

const CATEGORIES: ChipOption<Category>[] = [
  { value: 'hot', label: 'Hot', icon: '🔥' },
  { value: 'women', label: 'Women', icon: '👚' },
  { value: 'men', label: 'Men', icon: '👕' },
  { value: 'shoes', label: 'Shoes', icon: '👟' },
];

export default function Store() {
  const { likes, toggleLike } = useStore();
  const [category, setCategory] = useState<Category>('hot');
  const [product, setProduct] = useState<Product | null>(null);
  const tabBarSpace = useTabBarSpace();
  const [first, ...others] = filterProducts(PRODUCTS, category, likes);

  return (
    <TabScreen tab="home" tabs={['likes', 'home', 'contacts', 'cart']}>
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View>
          <Chips
            accessibilityLabel="Category"
            contentContainerClassName="px-7 pt-8 pb-5"
            onValueChange={setCategory}
            options={CATEGORIES}
            value={category}
            variant="pill"
          />
        </View>
        <View className="gap-[19px] px-7">
          {first ? (
            <ProductBanner
              image={<ProductArt className="pe-2 pt-4" product={first} />}
              liked={likes.includes(first.id)}
              name={first.name}
              onLikedChange={() => toggleLike(first.id)}
              onPress={() => setProduct(first)}
              price={formatPrice(first.price)}
            />
          ) : null}
          <ProductGrid onProductPress={setProduct} products={others} />
          <Button
            className="mt-3"
            onPress={() => router.push('/store/gallery')}
            variant="secondary"
          >
            See all products
          </Button>
        </View>
      </ScrollView>
      <ProductSheet onClose={() => setProduct(null)} product={product} />
    </TabScreen>
  );
}
