import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput } from 'react-native';

import { Page } from '@/components/page';
import type { SceneName } from '@/components/scene';
import { ScenePicker } from '@/components/scene-picker';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { addPost } from '@/db/actions';
import { toggle } from '@/lib/store';

/** The card of a post has room for three pictures. */
const MAX_PICTURES = 3;

export default function NewPost() {
  const [text, setText] = useState('');
  const [scenes, setScenes] = useState<SceneName[]>([]);

  return (
    <Page
      footer={
        <Button
          className="disabled:opacity-50"
          disabled={!text.trim() && scenes.length === 0}
          onPress={() => {
            addPost({ text: text.trim(), scenes });
            router.dismissTo('/feed/posts');
          }}
        >
          Post
        </Button>
      }
      title="Write a post"
    >
      <Card>
        <TextInput
          accessibilityLabel="Your story"
          className="min-h-36 text-start font-sans text-base text-foreground android:rtl:text-right"
          multiline
          onChangeText={setText}
          placeholder="What did you do today?"
          placeholderTextColorClassName="accent-muted-foreground"
          textAlignVertical="top"
          value={text}
        />
      </Card>
      <Text className="mt-7 mb-3 text-muted-foreground">
        {`Pictures, ${scenes.length} of ${MAX_PICTURES}`}
      </Text>
      <ScenePicker
        chosen={scenes}
        onPress={(scene) => setScenes(toggle(scenes, scene).slice(0, MAX_PICTURES))}
      />
    </Page>
  );
}
