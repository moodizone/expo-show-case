import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import { MissingPage } from '@/components/missing-page';
import { Scene, type SceneName } from '@/components/scene';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Avatar } from '@/components/ui/avatar';
import { CommentField } from '@/components/ui/comment-field';
import { HeroCard } from '@/components/ui/hero-card';
import { PostCard } from '@/components/ui/post-card';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';

const HIGHLIGHTS: { title: string; scene: SceneName }[] = [
  { title: 'When you wake up', scene: 'hills' },
  { title: 'Before it gets hot', scene: 'canyon' },
  { title: 'Late in the summer', scene: 'terraces' },
  { title: 'Out on the water', scene: 'lake' },
];

const POSTS: {
  id: string;
  name: string;
  emoji: string;
  tone: 'coral' | 'sunglow';
  date: string;
  text: string;
  scenes: SceneName[];
  likes: number;
  comments: string[];
}[] = [
  {
    id: 'ideas',
    name: 'Alice Smith',
    emoji: '👩🏻',
    tone: 'coral',
    date: '20 April at 4:20 PM',
    text: 'We’re interested in your ideas and would be glad to build something bigger out of it.',
    scenes: ['stream', 'terraces', 'hills'],
    likes: 49,
    comments: ['Count me in!', 'When do we start?', 'Such a good place for it.'],
  },
  {
    id: 'weekend',
    name: 'Ben Okafor',
    emoji: '👨🏾',
    tone: 'sunglow',
    date: '18 April at 9:05 AM',
    text: 'Two days by the sea, and no phone signal at all.',
    scenes: ['coast'],
    likes: 12,
    comments: ['Jealous.'],
  },
];

export default function Posts() {
  const [missing, setMissing] = useState<string | null>(null);
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen tab="home" tabs={['likes', 'home', 'contacts', 'notifications']}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: tabBarSpace }}
          keyboardShouldPersistTaps="handled"
        >
          <ScrollView
            contentContainerClassName="gap-[19px] px-7 py-6"
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {HIGHLIGHTS.map(({ scene, title }) => (
              <HeroCard
                image={<Scene name={scene} />}
                key={scene}
                onPress={() => router.push('/feed/cards')}
                size="sm"
                title={title}
              />
            ))}
          </ScrollView>
          <View className="gap-6 px-7">
            {POSTS.map((post) => (
              <Post key={post.id} onMissing={setMissing} post={post} />
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <MissingPage onClose={() => setMissing(null)} page={missing} />
    </TabScreen>
  );
}

type PostProps = { post: (typeof POSTS)[number]; onMissing: (page: string) => void };

function Post({ onMissing, post }: PostProps) {
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(post.comments);
  const [comment, setComment] = useState('');
  const [reading, setReading] = useState(false);

  const send = () => {
    if (!comment.trim()) return;
    setComments([...comments, comment.trim()]);
    setComment('');
  };

  return (
    <>
      <PostCard
        avatar={<Avatar alt="" className="h-12 w-12" fallback={post.emoji} tone={post.tone} />}
        commentsLabel={`${comments.length} ${comments.length === 1 ? 'Comment' : 'Comments'}`}
        detail={post.date}
        footer={
          <CommentField
            avatar={<Avatar alt="" fallback="👨🏻" size="sm" />}
            onAttachPress={() => onMissing('Attach a file')}
            onChangeText={setComment}
            onSubmitEditing={send}
            value={comment}
          />
        }
        images={post.scenes.map((scene) => <Scene key={scene} name={scene} />)}
        liked={liked}
        likesLabel={`${post.likes + (liked ? 1 : 0)} Likes`}
        name={post.name}
        onCommentsPress={() => setReading(true)}
        onLikedChange={setLiked}
        onSharePress={() => onMissing('Share')}
        shareLabel="Share"
        text={post.text}
      />
      <Sheet accessibilityLabel="Comments" onOpenChange={setReading} open={reading}>
        <View className="gap-4">
          <Text variant="title">Comments</Text>
          <ScrollView className="max-h-80">
            {comments.map((text, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: comments are only added at the end
              <Text className="py-3" key={`${index}-${text}`}>
                {text}
              </Text>
            ))}
          </ScrollView>
        </View>
      </Sheet>
    </>
  );
}
