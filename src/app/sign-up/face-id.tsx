import { router } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import { Pressable, View } from 'react-native';

import { FaceIcon, FaceScanIcon } from '@/components/face-icons';
import { AuthScreen } from '@/components/screen';
import { useSession } from '@/components/session';
import { useSignUpDraft } from '@/components/sign-up-draft';
import { StepButtons } from '@/components/step-buttons';
import { Button } from '@/components/ui/button';
import { IconTile } from '@/components/ui/icon-tile';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { scanFace } from '@/lib/mock-auth';
import { useThemeColors } from '@/lib/use-theme-color';

export default function FaceId() {
  const { draft } = useSignUpDraft();
  const { setUser } = useSession();
  const [scanning, setScanning] = useState(false);
  const [cobalt] = useThemeColors(['--color-cobalt-300']);

  const finish = () => {
    setUser(draft.name || 'Guest');
    router.dismissTo('/');
  };
  const onScanned = useEffectEvent(finish);

  // Closing the prompt cancels the scan.
  useEffect(() => (scanning ? scanFace(onScanned) : undefined), [scanning]);

  return (
    <AuthScreen subtitle="Enable it?" title="Face ID">
      <Pressable
        accessibilityLabel="Scan your face"
        accessibilityRole="button"
        className="self-start active:opacity-80"
        onPress={() => setScanning(true)}
      >
        <IconTile icon={FaceScanIcon} size="lg" tone="cobalt" />
      </Pressable>
      <Text className="mt-6 max-w-[280px] text-muted-foreground leading-[22px]">
        Face ID will allow you to log in with a scan of your face
      </Text>
      <View className="mt-14">
        <StepButtons onNext={() => setScanning(true)} />
      </View>
      <Button className="mt-1.5" onPress={finish} size="sm" variant="ghost">
        Skip Face ID
      </Button>

      <Sheet
        accessibilityLabel="Scanning your face"
        onOpenChange={setScanning}
        open={scanning}
        placement="center"
      >
        <FaceIcon color={cobalt} />
      </Sheet>
    </AuthScreen>
  );
}
