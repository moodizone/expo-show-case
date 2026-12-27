import { View } from 'react-native';

import { goBack } from '@/components/screen';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { ArrowIcon, type IconProps } from '@/components/ui/icons';

const BackArrow = (props: IconProps) => <ArrowIcon to="start" {...props} />;

type StepButtonsProps = { onNext: () => unknown; onBack?: () => void };

export function StepButtons({ onBack = goBack, onNext }: StepButtonsProps) {
  return (
    <View className="flex-row gap-3">
      <IconButton accessibilityLabel="Back" icon={BackArrow} onPress={onBack} />
      <NextButton className="flex-1" onPress={onNext} />
    </View>
  );
}

type NextButtonProps = {
  /** May be async. The button does not wait for it, so set `disabled` meanwhile. */
  onPress: () => unknown;
  className?: string;
  disabled?: boolean;
  label?: string;
};

export function NextButton({ label = 'Next', onPress, ...props }: NextButtonProps) {
  return (
    <Button
      endIcon={<ArrowIcon color="--color-primary-foreground" />}
      onPress={() => {
        onPress();
      }}
      {...props}
    >
      {label}
    </Button>
  );
}
