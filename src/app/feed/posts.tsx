import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import { Scene, type SceneName } from '@/components/scene';
import { ScenePicker } from '@/components/scene-picker';
import { SendSheet } from '@/components/send-sheet';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { CommentField } from '@/components/ui/comment-field';
import { HeroCard } from '@/components/ui/hero-card';
import { PostCard } from '@/components/ui/post-card';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { addComment, removePost, updatePost } from '@/db/actions';
import { useTable } from '@/db/database';
import type { Post as PostData } from '@/db/types';
import { longTime } from '@/lib/dates';

const HIGHLIGHTS: { title: string; scene: SceneName }[] = [
  { title: 'When you wake up', scene: 'hills' },
  { title: 'Before it gets hot', scene: 'canyon' },
  { title: 'Late in the summer', scene: 'terraces' },
  { title: 'Out on the water', scene: 'lake' },
];

export default function Posts() {
  const posts = useTable('posts');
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
            {posts.map((post) => (
              <Post key={post.id} post={post} />
            ))}
            <Button onPress={() => router.push('/feed/new-post')} variant="secondary">
              Write a post
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </TabScreen>
  );
}

type OpenSheet = 'comments' | 'share' | 'attach' | null;

function Post({ post }: { post: PostData }) {
  const user = useTable('user');
  const [comment, setComment] = useState('');
  const [open, setOpen] = useState<OpenSheet>(null);
  const { comments, id, liked, likes, saved } = post;
  const close = () => setOpen(null);

  const send = (scene?: SceneName) => {
    if (!comment.trim() && !scene) return;
    addComment(id, { text: comment.trim(), scene });
    setComment('');
  };

  return (
    <>
      <PostCard
        avatar={<Avatar alt="" className="h-12 w-12" fallback={post.emoji} tone={post.tone} />}
        commentsLabel={`${comments.length} ${comments.length === 1 ? 'Comment' : 'Comments'}`}
        detail={longTime(post.createdAt)}
        footer={
          <CommentField
            attachLabel="Attach a picture"
            avatar={
              <Avatar
                alt=""
                fallback={user?.emoji ?? '👨🏻'}
                size="sm"
                tone={user?.tone ?? 'meadow'}
              />
            }
            onAttachPress={() => setOpen('attach')}
            onChangeText={setComment}
            onSubmitEditing={() => send()}
            value={comment}
          />
        }
        images={
          post.scenes.length > 0
            ? post.scenes.map((scene) => <Scene key={scene} name={scene} />)
            : undefined
        }
        liked={liked}
        likesLabel={`${likes + (liked ? 1 : 0)} Likes`}
        name={post.author}
        onCommentsPress={() => setOpen('comments')}
        onLikedChange={(value) => updatePost(id, { liked: value })}
        onSharePress={() => setOpen('share')}
        shareLabel="Share"
        text={post.text}
      />

      <Sheet accessibilityLabel="Comments" onOpenChange={close} open={open === 'comments'}>
        <View className="gap-4">
          <Text variant="title">Comments</Text>
          {comments.length === 0 ? (
            <Text className="text-muted-foreground">Nobody has said anything yet.</Text>
          ) : null}
          <ScrollView className="max-h-80">
            {comments.map(({ author, emoji, id: key, scene, text }) => (
              <View className="flex-row gap-3 py-2.5" key={key}>
                <Text aria-hidden className="text-2xl">
                  {emoji}
                </Text>
                <View className="flex-1 gap-1">
                  <Text variant="label">{author}</Text>
                  {text ? <Text>{text}</Text> : null}
                  {scene ? (
                    <View className="mt-1 h-28 w-40 overflow-hidden rounded-lg">
                      <Scene name={scene} />
                    </View>
                  ) : null}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </Sheet>

      <Sheet accessibilityLabel="Attach a picture" onOpenChange={close} open={open === 'attach'}>
        <View className="gap-5">
          <Text variant="title">Attach a picture</Text>
          <ScenePicker
            onPress={(scene) => {
              send(scene);
              close();
            }}
          />
        </View>
      </Sheet>

      <SendSheet
        message={{ text: `${post.author}: ${post.text}`, scene: post.scenes[0] }}
        onOpenChange={close}
        open={open === 'share'}
      >
        <Button
          onPress={() => {
            updatePost(id, { saved: !saved });
            close();
          }}
          variant="secondary"
        >
          {saved ? 'Remove from bookmarks' : 'Save to bookmarks'}
        </Button>
        {user && post.author === user.name ? (
          <Button onPress={() => removePost(id)} variant="ghost">
            Delete this post
          </Button>
        ) : null}
      </SendSheet>
    </>
  );
}
