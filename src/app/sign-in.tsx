import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useForm } from 'react-hook-form';
import { Alert, View } from 'react-native';

import { FormField } from '@/components/form-field';
import { AuthScreen } from '@/components/screen';
import { useSession } from '@/components/session';
import { NextButton } from '@/components/step-buttons';
import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { LockIcon, UserIcon } from '@/components/ui/icons';
import { signInSchema } from '@/lib/auth-schemas';
import { signIn } from '@/lib/mock-auth';

export default function SignIn() {
  const { setUser } = useSession();
  const { control, formState, handleSubmit, setFocus } = useForm({
    defaultValues: { username: '', password: '' },
    resolver: zodResolver(signInSchema),
  });

  const submit = handleSubmit(async ({ username }) => {
    await signIn();
    setUser(username);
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
      <Button
        className="mt-1.5"
        onPress={() =>
          Alert.alert('No password needed', 'This is a demo: any username and password will do.')
        }
        size="sm"
        variant="ghost"
      >
        Forgot password?
      </Button>
      <Button className="mt-9" onPress={() => router.push('/sign-up')} variant="secondary">
        Create an account
      </Button>
    </AuthScreen>
  );
}
