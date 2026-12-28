import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { FormField } from '@/components/form-field';
import { AuthScreen } from '@/components/screen';
import { NextButton } from '@/components/step-buttons';
import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { LockIcon, UserIcon } from '@/components/ui/icons';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { signInAs } from '@/db/actions';
import { signInSchema } from '@/lib/auth-schemas';
import { signIn } from '@/lib/mock-auth';

export default function SignIn() {
  const [helping, setHelping] = useState(false);
  const { control, formState, handleSubmit, setFocus } = useForm({
    defaultValues: { username: '', password: '' },
    resolver: zodResolver(signInSchema),
  });

  const submit = handleSubmit(async ({ username }) => {
    await signIn();
    signInAs(username);
    router.dismissTo('/');
  });

  return (
    <AuthScreen subtitle="Sign in to continue" title="Welcome!">
      <View className="gap-[38px]">
        <FormField
          autoCapitalize="none"
          autoComplete="username"
          autoCorrect={false}
          control={control}
          label="Username"
          name="username"
          onSubmitEditing={() => setFocus('password')}
          returnKeyType="next"
          startSlot={<IconTile icon={UserIcon} tone="sunglow" />}
          submitBehavior="submit"
        />
        <FormField
          autoComplete="current-password"
          control={control}
          label="Password"
          name="password"
          onSubmitEditing={() => submit()}
          returnKeyType="done"
          secureTextEntry
          startSlot={<IconTile icon={LockIcon} tone="coral" />}
        />
      </View>
      <NextButton
        className="mt-16"
        disabled={formState.isSubmitting}
        label="Sign in"
        onPress={submit}
      />
      <Button className="mt-1.5" onPress={() => setHelping(true)} size="sm" variant="ghost">
        Forgot password?
      </Button>
      <Button className="mt-9" onPress={() => router.push('/sign-up')} variant="secondary">
        Create an account
      </Button>

      <Sheet accessibilityLabel="No password needed" onOpenChange={setHelping} open={helping}>
        <View className="gap-6">
          <View className="gap-2">
            <Text variant="title">No password needed</Text>
            <Text className="text-muted-foreground">
              This is a demo: any username and password will do.
            </Text>
          </View>
          <Button onPress={() => setHelping(false)} variant="secondary">
            OK
          </Button>
        </View>
      </Sheet>
    </AuthScreen>
  );
}
