import { useEffect, useState } from 'react';
import { Pressable } from 'react-native';

import { NextButton } from '@/components/step-buttons';
import { OtpInput } from '@/components/ui/otp-input';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { sendSms, verifyCode } from '@/lib/mock-auth';

type CodeSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
};

/** The design's SMS and Code screens: the same sheet before and after the code is filled in. */
export function CodeSheet({ onOpenChange, onVerified, open }: CodeSheetProps) {
  const [code, setCode] = useState('');
  const [received, setReceived] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);

  // Every time the sheet opens, a new "SMS" is on its way.
  useEffect(() => {
    if (!open) return;
    setCode('');
    setReceived(null);
    setError(undefined);
    return sendSms(setReceived);
  }, [open]);

  const changeCode = (value: string) => {
    // Not by making the input read-only: that would close the keyboard after a wrong code.
    if (checking) return;
    setCode(value);
    setError(undefined);
  };

  const submit = async () => {
    setChecking(true);
    const correct = await verifyCode(code);
    setChecking(false);
    if (correct) onVerified();
    else setError('That code is not right. Please try again.');
  };

  return (
    <Sheet
      accessibilityLabel="Enter the code"
      header={
        received && code === '' ? (
          <Pressable
            accessibilityLabel={`Paste ${received} from SMS`}
            accessibilityRole="button"
            className="min-h-16 items-center justify-center active:opacity-70"
            onPress={() => changeCode(received)}
          >
            <Text
              className="text-muted-foreground uppercase tracking-wide dark:text-meadow-400"
              variant="caption"
            >
              Paste from SMS
            </Text>
            <Text className="text-muted-foreground dark:text-meadow-400" variant="label">
              {received}
            </Text>
          </Pressable>
        ) : null
      }
      onOpenChange={onOpenChange}
      open={open}
    >
      <OtpInput error={error} onChangeText={changeCode} value={code} />
      <Text className="mt-6 text-muted-foreground leading-[22px]">
        Please enter the 4-digit code we sent to your number as an SMS
      </Text>
      {code === '' ? null : (
        <NextButton className="mt-4" disabled={code.length < 4 || checking} onPress={submit} />
      )}
    </Sheet>
  );
}
