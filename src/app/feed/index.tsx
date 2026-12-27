import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Scene, type SceneName } from '@/components/scene';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { StarIcon } from '@/components/ui/icons';
import { MediaCard } from '@/components/ui/media-card';
import { PromoCard } from '@/components/ui/promo-card';
import { Text } from '@/components/ui/text';
import { updateTable, useTable } from '@/db/database';
import { toggle } from '@/lib/store';

const STORIES: {
  id: string;
  title: string;
  description: string;
  likes: number;
  scene: SceneName;
}[] = [
  {
    id: 'stream',
    title: 'Weekly progress',
    description: 'Weekly progress on dieting',
    likes: 42,
    scene: 'stream',
  },
  {
    id: 'coast',
    title: 'A walk by the sea',
    description: 'Six kilometres before breakfast',
    likes: 18,
    scene: 'coast',
  },
  {
    id: 'hills',
    title: 'Up the green hills',
    description: 'The first long walk of the year',
    likes: 97,
    scene: 'hills',
  },
];

export default function Feed() {
  const [messageOpen, setMessageOpen] = useState(true);
  const likes = useTable('likedStories');
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen tab="home" variant="circle">
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View className="gap-4 px-7 pt-[50px]">
          <Text className="mb-1 ms-[3px]" variant="display">
            Feed
          </Text>
          {messageOpen ? (
            <PromoCard
              actionLabel="ok"
              description="It looks like you are on track. Please continue to follow your daily plan"
              icon={StarIcon}
              onActionPress={() => setMessageOpen(false)}
              title="Weekly Progress"
            />
          ) : null}
          {STORIES.map(({ description, id, likes: others, scene, title }) => {
            const liked = likes.includes(id);
            return (
              <MediaCard
                description={description}
                image={<Scene name={scene} />}
                key={id}
                liked={liked}
                likes={`${others + (liked ? 1 : 0)} likes`}
                onLikedChange={() => updateTable('likedStories', (all) => toggle(all, id))}
                onPress={() => router.push('/feed/cards')}
                title={title}
              />
            );
          })}
        </View>
      </ScrollView>
    </TabScreen>
  );
}
