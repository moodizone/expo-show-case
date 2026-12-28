import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Page } from '@/components/page';
import { Scene } from '@/components/scene';
import { goBack } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { updateArticle } from '@/db/actions';
import { useTable } from '@/db/database';

export default function Article() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const article = useTable('articles').find((item) => item.id === id);
  if (!article) return <NotFound what="article" />;

  const { body, minutes, read, saved, scene, summary, title } = article;

  return (
    <Page
      footer={
        <View className="flex-row gap-3">
          <Button
            className="flex-1"
            onPress={() => updateArticle(id, { saved: !saved })}
            variant="secondary"
          >
            {saved ? 'Saved' : 'Save'}
          </Button>
          <Button
            className="flex-1"
            onPress={() => {
              updateArticle(id, { read: !read });
              if (!read) goBack();
            }}
          >
            {read ? 'Mark as new' : 'Done'}
          </Button>
        </View>
      }
      title={title}
    >
      <View className="h-52 overflow-hidden rounded-card">
        <Scene name={scene} />
      </View>
      <Text className="mt-5 text-muted-foreground">{`${minutes} minutes`}</Text>
      <Text className="mt-2 text-lg leading-7" variant="label">
        {summary}
      </Text>
      {body.map((paragraph) => (
        <Text className="mt-4 leading-7" key={paragraph}>
          {paragraph}
        </Text>
      ))}
    </Page>
  );
}
