import { router } from 'expo-router';

import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';

/** For an address that leads to something that was removed, or never existed. */
export function NotFound({ what }: { what: string }) {
  return (
    <Page title="Not here">
      <EmptyState
        description="It may have been removed, or the link is wrong."
        image="🔎"
        title={`There is no such ${what}`}
      >
        <Button onPress={() => router.dismissTo('/')}>Go home</Button>
      </EmptyState>
    </Page>
  );
}
