import { useState } from 'react';
import { ScrollView } from 'react-native';

import { FlameIcon, PinIcon } from '@/components/app-icons';
import { Scene, type SceneName } from '@/components/scene';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Carousel } from '@/components/ui/carousel';
import { HeroCard } from '@/components/ui/hero-card';
import { Text } from '@/components/ui/text';
import { isRightToLeft } from '@/lib/direction';

const WALKS: {
  place: string;
  title: string;
  views: string;
  price: string;
  rating: number;
  scene: SceneName;
}[] = [
  {
    place: 'Barcelona',
    title: 'Natural walk to the top',
    views: '2500',
    price: '$120',
    rating: 4,
    scene: 'hills',
  },
  {
    place: 'Utah',
    title: 'Down into the canyon',
    views: '1820',
    price: '$95',
    rating: 5,
    scene: 'canyon',
  },
  {
    place: 'Bled',
    title: 'Once around the lake',
    views: '940',
    price: '$60',
    rating: 3,
    scene: 'lake',
  },
];

export default function FullScreenCards() {
  const [index, setIndex] = useState(0);
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen tab="home" variant="circle">
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <Text className="px-[51px] pt-[34px] pb-[17px] text-2xl" variant="title">
          Walks
        </Text>
        <Carousel
          rtl={isRightToLeft()}
          accessibilityLabel="Walks"
          className="pb-8"
          data={WALKS}
          getItemLabel={({ place, price, rating, title }) =>
            `${title}, ${place}, ${price}, ${rating} of 5 stars`
          }
          index={index}
          onIndexChange={setIndex}
          renderItem={({ place, price, rating, scene, title, views }) => (
            <HeroCard
              endDetail={{ icon: FlameIcon, label: views }}
              image={<Scene name={scene} />}
              price={price}
              rating={rating}
              startDetail={{ icon: PinIcon, label: place }}
              title={title}
            />
          )}
        />
      </ScrollView>
    </TabScreen>
  );
}
