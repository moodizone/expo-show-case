import { useState } from 'react';
import { View } from 'react-native';

import { Page } from '@/components/page';
import { goBack } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { Rating } from '@/components/ui/rating';
import { Text } from '@/components/ui/text';
import { updateTable, useTable } from '@/db/database';

const REACTIONS = ['', '😕', '😐', '🙂', '😊', '🤩'];

export default function Rate() {
  const saved = useTable('rating');
  const [rating, setRating] = useState(saved);

  return (
    <Page
      footer={
        <Button
          className="disabled:opacity-50"
          disabled={rating === 0}
          onPress={() => {
            updateTable('rating', () => rating);
            goBack();
          }}
        >
          {saved ? 'Change my rating' : 'Rate the app'}
        </Button>
      }
      title="Rate us"
    >
      <View className="items-center gap-7 pt-10">
        <Text aria-hidden className="text-[88px] leading-[104px]">
          {REACTIONS[rating] || '🐥'}
        </Text>
        <Rating onValueChange={setRating} size={36} value={rating} />
        <Text className="max-w-[260px] text-center text-muted-foreground leading-[22px]">
          How do you like the app? Your answer stays on this device.
        </Text>
      </View>
    </Page>
  );
}
