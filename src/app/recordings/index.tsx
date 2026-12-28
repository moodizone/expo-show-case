import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ChevronIcon } from '@/components/ui/icons';
import { Text } from '@/components/ui/text';
import { Waveform } from '@/components/ui/waveform';
import { useTable } from '@/db/database';
import { shortTime } from '@/lib/dates';
import { formatDuration } from '@/lib/waveform-samples';

export default function Recordings() {
  const recordings = useTable('recordings');

  return (
    <Page title="Recordings">
      {recordings.length === 0 ? (
        <EmptyState
          description="Voice messages that people send you show up here."
          image="🎙️"
          title="No recordings"
        >
          <Button onPress={() => router.push('/contacts')}>Go to your contacts</Button>
        </EmptyState>
      ) : null}
      <View className="gap-4">
        {recordings.map(({ createdAt, duration, id, samples, title }) => (
          <Pressable
            accessibilityLabel={`${title}, ${formatDuration(duration)}, ${shortTime(createdAt)}`}
            accessibilityRole="button"
            className="gap-4 rounded-card bg-card p-6 shadow-card active:opacity-80"
            key={id}
            onPress={() => router.push(`/recordings/${id}`)}
          >
            <View className="flex-row items-center gap-3">
              <View className="flex-1 gap-1">
                <Text variant="label">{title}</Text>
                <Text className="text-muted-foreground" variant="small">
                  {`${formatDuration(duration)}, ${shortTime(createdAt)}`}
                </Text>
              </View>
              <ChevronIcon color="--color-muted-foreground" />
            </View>
            <Waveform bars={40} color="--color-sunglow-300" progress={1} samples={samples} />
          </Pressable>
        ))}
      </View>
    </Page>
  );
}
