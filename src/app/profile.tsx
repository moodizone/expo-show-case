import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { z } from 'zod';

import { MessageIcon, PhoneIcon } from '@/components/app-icons';
import { FormField } from '@/components/form-field';
import { Page } from '@/components/page';
import { goBack } from '@/components/screen';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { IconTile } from '@/components/ui/icon-tile';
import { UserIcon } from '@/components/ui/icons';
import { Text } from '@/components/ui/text';
import { updateUser } from '@/db/actions';
import { useTable } from '@/db/database';
import type { User } from '@/db/types';

const FACES = [
  { emoji: '🐥', tone: 'sunglow' },
  { emoji: '🐨', tone: 'meadow' },
  { emoji: '🐱', tone: 'coral' },
  { emoji: '🐳', tone: 'cobalt' },
  { emoji: '🐙', tone: 'royal' },
  { emoji: '🦊', tone: 'carrot' },
] as const;

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.'),
  email: z.email('Enter an email address.'),
  phone: z.string().trim().min(6, 'Enter a phone number.'),
});

export default function Profile() {
  const user = useTable('user');

  if (!user) {
    return (
      <Page title="Profile">
        <EmptyState description="Sign in to see your profile." image="👋" title="Who are you?">
          <Button onPress={() => router.replace('/sign-in')}>Sign in</Button>
        </EmptyState>
      </Page>
    );
  }
  return <ProfileForm user={user} />;
}

function ProfileForm({ user }: { user: User }) {
  const [face, setFace] = useState<{ emoji: string; tone: User['tone'] }>(user);
  const { control, handleSubmit } = useForm({
    defaultValues: { name: user.name, email: user.email, phone: user.phone },
    resolver: zodResolver(profileSchema),
  });

  const save = handleSubmit((values) => {
    updateUser({ ...values, emoji: face.emoji, tone: face.tone });
    goBack();
  });

  return (
    <Page footer={<Button onPress={() => save()}>Save</Button>} title="Profile">
      <View className="items-center gap-3">
        <Avatar
          alt=""
          fallback={<Text className="text-5xl">{face.emoji}</Text>}
          size="lg"
          tone={face.tone}
        />
        <Text className="text-muted-foreground">{`@${user.username}`}</Text>
      </View>
      <View accessibilityRole="radiogroup" className="mt-5 mb-9 flex-row justify-between">
        {FACES.map((option) => (
          <Pressable
            accessibilityLabel={`Picture ${option.emoji}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: option.emoji === face.emoji }}
            className={
              option.emoji === face.emoji
                ? 'rounded-full border-2 border-primary p-0.5'
                : 'rounded-full border-2 border-transparent p-0.5'
            }
            key={option.emoji}
            onPress={() => setFace(option)}
          >
            <Avatar alt="" fallback={option.emoji} size="sm" tone={option.tone} />
          </Pressable>
        ))}
      </View>
      <View className="gap-8">
        <FormField
          autoComplete="name"
          control={control}
          label="Your full name"
          name="name"
          startSlot={<IconTile icon={UserIcon} tone="sunglow" />}
        />
        <FormField
          autoCapitalize="none"
          autoComplete="email"
          control={control}
          keyboardType="email-address"
          label="Email"
          name="email"
          startSlot={<IconTile icon={MessageIcon} tone="coral" />}
        />
        <FormField
          autoComplete="tel"
          control={control}
          keyboardType="phone-pad"
          label="Phone number"
          name="phone"
          startSlot={<IconTile icon={PhoneIcon} tone="cobalt" />}
        />
      </View>
    </Page>
  );
}
