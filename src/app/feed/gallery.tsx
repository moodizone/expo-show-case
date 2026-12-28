import { ScrollView } from 'react-native';

import { GalleryTiles } from '@/components/gallery-tiles';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';

export default function Gallery() {
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen tab="home" variant="circle">
      <ScrollView
        contentContainerClassName="px-7 pt-[39px]"
        contentContainerStyle={{ paddingBottom: tabBarSpace }}
      >
        <GalleryTiles />
      </ScrollView>
    </TabScreen>
  );
}
