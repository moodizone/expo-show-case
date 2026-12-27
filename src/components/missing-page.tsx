import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';

type MissingPageProps = {
  /** The name of the page someone tried to open, or null. */
  page: string | null;
  onClose: () => void;
};

/** For buttons in the design that lead to a page the app does not have. */
export function MissingPage({ onClose, page }: MissingPageProps) {
  // Keeps the name on the sheet while it slides away.
  const [shown, setShown] = useState(page);
  if (page && page !== shown) setShown(page);

  return (
    <Sheet accessibilityLabel={shown ?? ''} onOpenChange={onClose} open={page !== null}>
      <View className="gap-6">
        <View className="gap-2">
          <Text variant="title">{shown}</Text>
          <Text className="text-muted-foreground">This page is not in the app yet.</Text>
        </View>
        <Button onPress={onClose} variant="secondary">
          OK
        </Button>
      </View>
    </Sheet>
  );
}
