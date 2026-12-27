import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Scene } from '@/components/scene';
import { Text } from '@/components/ui/text';
import type { Article } from '@/db/types';

export function ArticleRow({ article }: { article: Article }) {
  const { id, minutes, read, scene, summary, title } = article;
  const detail = `${minutes} min${read ? ', read' : ''}`;

  return (
    <Pressable
      accessibilityLabel={`${title}, ${summary} ${detail}`}
      accessibilityRole="link"
      className="flex-row overflow-hidden rounded-card bg-card shadow-card active:opacity-80"
      onPress={() => router.push(`/reading/${id}`)}
    >
      <View className="w-28">
        <View className="absolute inset-0 overflow-hidden rounded-s-card">
          <Scene name={scene} />
        </View>
      </View>
      <View className="flex-1 gap-1 px-5 py-5">
        <Text variant="label">{title}</Text>
        <Text className="text-muted-foreground leading-5" variant="small">
          {summary}
        </Text>
        <Text className={read ? 'mt-1 text-muted-foreground' : 'mt-1 text-primary'} variant="small">
          {detail}
        </Text>
      </View>
    </Pressable>
  );
}
