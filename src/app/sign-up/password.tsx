import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { FormField } from '@/components/form-field';
import { AuthScreen } from '@/components/screen';
import { useSignUpDraft } from '@/components/sign-up-draft';
import { StepButtons } from '@/components/step-buttons';
import { IconTile } from '@/components/ui/icon-tile';
import { LockIcon } from '@/components/ui/icons';
import { passwordSchema } from '@/lib/auth-schemas';

export default function Password() {
  const { draft } = useSignUpDraft();
  const { control, handleSubmit, setFocus } = useForm({
    defaultValues: { password: '', confirmPassword: '' },
    resolver: zodResolver(passwordSchema),
  });

  const submit = handleSubmit(() => router.push('/sign-up/phone'));

  return (
    // The name is missing only if this screen was opened from the list.
    <AuthScreen subtitle={draft.name || 'Choose a password'} title="Hello!">
      <View className="gap-[38px]">
        <FormField
          autoComplete="new-password"
          control={control}
          label="Create password"
          name="password"
          onSubmitEditing={() => setFocus('confirmPassword')}
          returnKeyType="next"
          secureTextEntry
          startSlot={<IconTile icon={LockIcon} tone="coral" />}
          submitBehavior="submit"
        />
        <FormField
          autoComplete="new-password"
          control={control}
          label="Repeat your password"
          name="confirmPassword"
          onSubmitEditing={() => submit()}
          returnKeyType="next"
          secureTextEntry
          startSlot={<IconTile icon={LockIcon} tone="coral" />}
        />
      </View>
      <View className="mt-16">
        <StepButtons onNext={submit} />
      </View>
    </AuthScreen>
  );
}
