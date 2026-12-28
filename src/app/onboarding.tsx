import { router, useCanGoBack } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OnboardingArt, type SceneName } from '@/components/onboarding-art';
import { goBack, Screen } from '@/components/screen';
import { StepButtons } from '@/components/step-buttons';
import { Carousel } from '@/components/ui/carousel';
import { PageDots } from '@/components/ui/page-dots';
import { Text } from '@/components/ui/text';
import { finishOnboarding } from '@/db/actions';
import { isRightToLeft } from '@/lib/direction';

type Slide = { title: string; description: string; scene: SceneName };

const SLIDES: Slide[] = [
  {
    title: 'Join our awesome community',
    description: 'It looks like you are on track. Please continue to follow your daily plan',
    scene: 'meadow',
  },
  {
    title: 'Stay focused and consistent',
    description: 'Your journey matters. Keep showing up and growing each day',
    scene: 'sea',
  },
  {
    title: 'Build better routines',
    description: 'Success is shaped by small, repeated actions. Keep going',
    scene: 'mountains',
  },
];

/** Everything on the screen except the picture, so that it takes the height that is left. */
const OTHER_CONTENT = 222;

export default function Onboarding() {
  const canGoBack = useCanGoBack();
  const [index, setIndex] = useState(0);
  const progress = useSharedValue(0);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available = height - insets.top - insets.bottom - OTHER_CONTENT;

  return (
    <Screen>
      <Carousel
        rtl={isRightToLeft()}
        accessibilityLabel="Introduction"
        className="pt-5 pb-8"
        data={SLIDES}
        getItemLabel={(slide, i) => `${slide.title}, ${i + 1} / ${SLIDES.length}`}
        index={index}
        onIndexChange={setIndex}
        progress={progress}
        renderItem={(slide) => (
          <OnboardingArt height={Math.min(Math.max(available, 240), 439)} scene={slide.scene} />
        )}
      />
      <View className="min-h-[92px]">
        {SLIDES.map((slide, i) => (
          <Caption
            current={i === index}
            index={i}
            key={slide.title}
            progress={progress}
            {...slide}
          />
        ))}
      </View>
      <PageDots className="mt-6" count={SLIDES.length} index={index} progress={progress} />
      <View className="mt-10 px-8">
        <StepButtons
          // The first time, there is nothing before this screen.
          onBack={index > 0 ? () => setIndex(index - 1) : canGoBack ? goBack : null}
          onNext={() => {
            if (index < SLIDES.length - 1) setIndex(index + 1);
            else {
              finishOnboarding();
              router.replace('/sign-in');
            }
          }}
        />
      </View>
    </Screen>
  );
}

type CaptionProps = Slide & { current: boolean; index: number; progress: SharedValue<number> };

/** Rises into place and fades as the pictures move. */
function Caption({ current, description, index, progress, title }: CaptionProps) {
  const style = useAnimatedStyle(() => {
    const offset = index - progress.get();
    return {
      opacity: interpolate(Math.abs(offset), [0, 0.6], [1, 0], 'clamp'),
      transform: [{ translateY: offset * 40 }],
    };
  });

  return (
    <Animated.View
      aria-hidden={!current}
      // The first caption gives the area its height; the others lie on top of it.
      style={[index === 0 ? null : { position: 'absolute', start: 0, end: 0, top: 0 }, style]}
    >
      <View className="items-center gap-2 px-8">
        <Text className="text-center" variant="title">
          {title}
        </Text>
        <Text className="max-w-[300px] text-center text-muted-foreground leading-6">
          {description}
        </Text>
      </View>
    </Animated.View>
  );
}
