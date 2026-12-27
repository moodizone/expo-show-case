import { useState } from 'react';
import { View } from 'react-native';

import { CardIcon } from '@/components/app-icons';
import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { IconTile } from '@/components/ui/icon-tile';
import { PaymentCard } from '@/components/ui/payment-card';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { newId, updateTable, useTable } from '@/db/database';
import type { Tone } from '@/lib/tones';

const TONES: Tone[] = ['meadow', 'cobalt', 'coral', 'royal', 'carrot'];

/** Made up, so nobody ever types a real card number into a demo. */
function createCard(name: string, position: number) {
  const now = new Date();
  return {
    id: newId(),
    name,
    last4: String(1000 + Math.floor(Math.random() * 9000)),
    expires: `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getFullYear() + 4).slice(-2)}`,
    tone: TONES[position % TONES.length] ?? 'meadow',
  };
}

export default function Payment() {
  const cards = useTable('cards');
  const user = useTable('user');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');

  return (
    <Page footer={<Button onPress={() => setAdding(true)}>Add a card</Button>} title="Payment">
      {cards.length === 0 ? (
        <EmptyState
          description="You can still pay for your orders when they arrive."
          image="💳"
          title="No cards"
        />
      ) : null}
      <View className="gap-4">
        {cards.map(({ expires, id, last4, name: cardName, tone }) => (
          <View key={id}>
            <PaymentCard
              expires={expires}
              holder={user?.name ?? 'Alice Smith'}
              last4={last4}
              name={cardName}
              tone={tone}
            />
            <Button
              accessibilityLabel={`Remove ${cardName}`}
              onPress={() => updateTable('cards', (all) => all.filter((card) => card.id !== id))}
              size="sm"
              variant="ghost"
            >
              Remove
            </Button>
          </View>
        ))}
      </View>

      <Sheet accessibilityLabel="Add a card" onOpenChange={setAdding} open={adding}>
        <View className="gap-6">
          <View className="gap-2">
            <Text variant="title">Add a card</Text>
            <Text className="text-muted-foreground">
              This is a demo. It makes up a number, so you never have to enter your own.
            </Text>
          </View>
          <Field
            label="Name, such as Savings"
            onChangeText={setName}
            startSlot={<IconTile icon={CardIcon} tone="cobalt" />}
            value={name}
          />
          <Button
            className="disabled:opacity-50"
            disabled={!name.trim()}
            onPress={() => {
              updateTable('cards', (all) => [...all, createCard(name.trim(), all.length)]);
              setAdding(false);
              setName('');
            }}
          >
            Add
          </Button>
        </View>
      </Sheet>
    </Page>
  );
}
