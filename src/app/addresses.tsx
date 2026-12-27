import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';

import { HomeIcon, PinIcon, StarIcon, TrashIcon } from '@/components/app-icons';
import { FormField } from '@/components/form-field';
import { Page } from '@/components/page';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { IconTile } from '@/components/ui/icon-tile';
import { ListRow } from '@/components/ui/list-row';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { newId, updateTable, useTable } from '@/db/database';

const addressSchema = z.object({
  label: z.string().trim().min(1, 'Give it a name.'),
  street: z.string().trim().min(1, 'Enter a street and number.'),
  city: z.string().trim().min(1, 'Enter a city.'),
});

export default function Addresses() {
  const addresses = useTable('addresses');
  const [adding, setAdding] = useState(false);
  const { control, handleSubmit, reset } = useForm({
    defaultValues: { label: '', street: '', city: '' },
    resolver: zodResolver(addressSchema),
  });

  const add = handleSubmit((values) => {
    updateTable('addresses', (all) => [...all, { ...values, id: newId() }]);
    setAdding(false);
    reset();
  });

  return (
    <Page
      footer={<Button onPress={() => setAdding(true)}>Add an address</Button>}
      padded={false}
      title="Addresses"
    >
      {addresses.length === 0 ? (
        <EmptyState
          description="The store needs one to send your orders to."
          image="🏠"
          title="No addresses"
        />
      ) : null}
      <View className="bg-card">
        {addresses.map(({ city, id, label, street }, i) => (
          <ListRow
            description={`${street}\n${city}`}
            endSlot={
              <IconButton
                accessibilityLabel={`Remove ${label}`}
                icon={TrashIcon}
                iconSize={20}
                onPress={() =>
                  updateTable('addresses', (all) => all.filter((address) => address.id !== id))
                }
                size="xs"
              />
            }
            key={id}
            separator={i < addresses.length - 1 ? 'edge' : undefined}
            startSlot={<IconTile icon={HomeIcon} />}
            title={label}
          />
        ))}
      </View>

      <Sheet accessibilityLabel="Add an address" onOpenChange={setAdding} open={adding}>
        <View className="gap-7">
          <Text variant="title">Add an address</Text>
          <FormField
            control={control}
            label="Name, such as Home"
            name="label"
            startSlot={<IconTile icon={StarIcon} tone="sunglow" />}
          />
          <FormField
            autoComplete="street-address"
            control={control}
            label="Street and number"
            name="street"
            startSlot={<IconTile icon={HomeIcon} tone="meadow" />}
          />
          <FormField
            control={control}
            label="City"
            name="city"
            startSlot={<IconTile icon={PinIcon} tone="coral" />}
          />
          <Button onPress={() => add()}>Save</Button>
        </View>
      </Sheet>
    </Page>
  );
}
