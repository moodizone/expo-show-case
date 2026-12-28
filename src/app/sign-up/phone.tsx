import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { useController, useForm } from 'react-hook-form';
import { Keyboard, View } from 'react-native';

import { CodeSheet } from '@/components/code-sheet';
import { COUNTRIES, CountrySheet } from '@/components/country-sheet';
import { AuthScreen } from '@/components/screen';
import { useSignUpDraft } from '@/components/sign-up-draft';
import { StepButtons } from '@/components/step-buttons';
import { PhoneField } from '@/components/ui/phone-field';
import { Text } from '@/components/ui/text';
import { nationalNumber, phoneSchema } from '@/lib/auth-schemas';

export default function Phone() {
  const { updateDraft } = useSignUpDraft();
  const [sheet, setSheet] = useState<'country' | 'code' | null>(null);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const { control, handleSubmit } = useForm({
    defaultValues: { phone: '' },
    resolver: zodResolver(phoneSchema),
  });
  const { field, fieldState } = useController({ control, name: 'phone' });

  const submit = handleSubmit(({ phone }) => {
    updateDraft({ phone: country.code + nationalNumber(phone) });
    Keyboard.dismiss();
    setSheet('code');
  });

  return (
    <AuthScreen subtitle="to start working" title="Sign up">
      <PhoneField
        className="-me-8"
        countryCode={country.code}
        countryLabel={`Country: ${country.name}`}
        error={fieldState.error?.message}
        flag={<Text>{country.flag}</Text>}
        label="Phone number"
        onBlur={field.onBlur}
        onChangeText={field.onChange}
        onCountryPress={() => {
          Keyboard.dismiss();
          setSheet('country');
        }}
        onSubmitEditing={() => submit()}
        ref={field.ref}
        returnKeyType="next"
        value={field.value}
      />
      <View className="mt-16">
        <StepButtons onNext={submit} />
      </View>

      <CountrySheet
        onOpenChange={() => setSheet(null)}
        onSelect={(selected) => {
          setCountry(selected);
          setSheet(null);
        }}
        open={sheet === 'country'}
        selected={country}
      />
      <CodeSheet
        onOpenChange={() => setSheet(null)}
        onVerified={() => {
          setSheet(null);
          router.push('/sign-up/face-id');
        }}
        open={sheet === 'code'}
      />
    </AuthScreen>
  );
}
