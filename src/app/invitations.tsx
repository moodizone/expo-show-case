import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Page } from '@/components/page';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Text } from '@/components/ui/text';
import { answerInvitation } from '@/db/actions';
import { useTable } from '@/db/database';
import { eventTime } from '@/lib/events';

export default function Invitations() {
  const invitations = useTable('invitations');
  const [answer, setAnswer] = useState('');

  return (
    <Page title="Invitations">
      {answer ? (
        <Text accessibilityLiveRegion="polite" className="mb-5 text-muted-foreground">
          {answer}
        </Text>
      ) : null}
      {invitations.length === 0 ? (
        <EmptyState
          description="The ones you accept are in your calendar."
          image="💌"
          title="No more invitations"
        >
          <Button onPress={() => router.push('/calendar')}>Open the calendar</Button>
        </EmptyState>
      ) : null}
      <View className="gap-5">
        {invitations.map(({ emoji, event, from, id, tone }) => (
          <Card className="gap-5" key={id}>
            <View className="flex-row items-center gap-4">
              <Avatar alt="" fallback={emoji} tone={tone} />
              <View className="flex-1 gap-1">
                <Text variant="label">{event.title}</Text>
                <Text className="text-muted-foreground" variant="small">
                  {eventTime({ ...event, id })}
                </Text>
                <Text className="text-muted-foreground" variant="small">
                  {`From ${from}`}
                </Text>
              </View>
            </View>
            <View className="flex-row gap-3">
              <Button
                accessibilityLabel={`Accept ${event.title}`}
                className="flex-1"
                onPress={() => {
                  answerInvitation(id, true);
                  setAnswer(`${event.title} is in your calendar.`);
                }}
                size="sm"
              >
                Accept
              </Button>
              <Button
                accessibilityLabel={`Decline ${event.title}`}
                className="flex-1"
                onPress={() => {
                  answerInvitation(id, false);
                  setAnswer(`You declined ${event.title}.`);
                }}
                size="sm"
                variant="secondary"
              >
                Decline
              </Button>
            </View>
          </Card>
        ))}
      </View>
    </Page>
  );
}
