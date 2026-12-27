import { View } from 'react-native';

import { ArticleRow } from '@/components/article-row';
import { ProgressBar } from '@/components/charts/progress-bar';
import { Page } from '@/components/page';
import { Text } from '@/components/ui/text';
import { useTable } from '@/db/database';

export default function Reading() {
  const articles = useTable('articles');
  const read = articles.filter((article) => article.read).length;

  return (
    <Page title="Reading list">
      <View className="mb-6 gap-3">
        <Text className="text-muted-foreground">{`${read} of ${articles.length} read`}</Text>
        <ProgressBar aria-hidden value={(read / articles.length) * 100} />
      </View>
      <View className="gap-4">
        {articles.map((article) => (
          <ArticleRow article={article} key={article.id} />
        ))}
      </View>
    </Page>
  );
}
