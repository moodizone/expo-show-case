import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { FormField } from '@/components/form-field';
import { AuthScreen } from '@/components/screen';
import { useSignUpDraft } from '@/components/sign-up-draft';
import { StepButtons } from '@/components/step-buttons';
import { IconTile } from '@/components/ui/icon-tile';
import { UserIcon } from '@/components/ui/icons';
import { nameSchema } from '@/lib/auth-schemas';

export default function Name() {
  const { draft, updateDraft } = useSignUpDraft();
  const { control, handleSubmit, setFocus } = useForm({
    defaultValues: { name: draft.name, username: draft.username },
    resolver: zodResolver(nameSchema),
  });

  const submit = handleSubmit((values) => {
    updateDraft(values);
    router.push('/sign-up/password');
  });

  return (
    <AuthScreen subtitle="Let's get introduced" title="Hello!">
      <View className="gap-[38px]">
        <FormField
          autoCapitalize="words"
          autoComplete="name"
          control={control}
          label="Your full name"
          name="name"
          onSubmitEditing={() => setFocus('username')}
          returnKeyType="next"
          startSlot={<IconTile icon={UserIcon} tone="sunglow" />}
          submitBehavior="submit"
        />
        <FormField
          autoCapitalize="none"
          autoComplete="username-new"
          autoCorrect={false}
          control={control}
          label="Username"
          name="username"
          onSubmitEditing={() => submit()}
          returnKeyType="next"
          startSlot={<IconTile icon={UserIcon} tone="sunglow" />}
        />
      </View>
      <View className="mt-16">
        <StepButtons onNext={submit} />
      </View>
    </AuthScreen>
  );
}
