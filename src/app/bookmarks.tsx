import { router } from 'expo-router';
import { View } from 'react-native';

import { ArticleRow } from '@/components/article-row';
import { Page } from '@/components/page';
import { Scene } from '@/components/scene';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PostCard } from '@/components/ui/post-card';
import { Text } from '@/components/ui/text';
import { updatePost } from '@/db/actions';
import { useTable } from '@/db/database';
import { longTime } from '@/lib/dates';

export default function Bookmarks() {
  const posts = useTable('posts').filter(({ saved }) => saved);
  const articles = useTable('articles').filter(({ saved }) => saved);

  return (
    <Page title="Bookmarks">
      {posts.length + articles.length === 0 ? (
        <EmptyState
          description="Save a post from its Share button, or an article while you read it."
          image="🔖"
          title="No bookmarks yet"
        >
          <Button onPress={() => router.push('/feed/posts')}>Go to the posts</Button>
        </EmptyState>
      ) : null}
      {posts.length > 0 ? (
        <View className="mb-8 gap-4">
          <Text accessibilityRole="header" variant="title">
            Posts
          </Text>
          {posts.map((post) => (
            <PostCard
              avatar={
                <Avatar alt="" className="h-12 w-12" fallback={post.emoji} tone={post.tone} />
              }
              detail={longTime(post.createdAt)}
              footer={
                <Button
                  onPress={() => updatePost(post.id, { saved: false })}
                  size="sm"
                  variant="ghost"
                >
                  Remove from bookmarks
                </Button>
              }
              images={
                post.scenes.length > 0
                  ? post.scenes.map((scene) => <Scene key={scene} name={scene} />)
                  : undefined
              }
              key={post.id}
              name={post.author}
              text={post.text}
            />
          ))}
        </View>
      ) : null}
      {articles.length > 0 ? (
        <View className="gap-4">
          <Text accessibilityRole="header" variant="title">
            Articles
          </Text>
          {articles.map((article) => (
            <ArticleRow article={article} key={article.id} />
          ))}
        </View>
      ) : null}
    </Page>
  );
}
