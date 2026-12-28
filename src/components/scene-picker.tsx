import { Pressable, View } from 'react-native';

import { Scene, type SceneName } from '@/components/scene';
import { cn } from '@/lib/utils';

export const SCENE_NAMES: Record<SceneName, string> = {
  hills: 'Green hills',
  canyon: 'Canyon',
  lake: 'Mountain lake',
  stream: 'Forest stream',
  coast: 'Coast',
  terraces: 'Rice terraces',
};

type ScenePickerProps = { chosen?: SceneName[]; onPress: (scene: SceneName) => void };

/** The app's own drawings, in place of the photos on the phone. */
export function ScenePicker({ chosen = [], onPress }: ScenePickerProps) {
  return (
    <View className="-m-1 flex-row flex-wrap">
      {(Object.keys(SCENE_NAMES) as SceneName[]).map((scene) => (
        <View className="h-24 w-1/3 p-1" key={scene}>
          <Pressable
            accessibilityLabel={SCENE_NAMES[scene]}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen.includes(scene) }}
            className={cn(
              'flex-1 overflow-hidden rounded-lg border-[3px] border-transparent active:opacity-80',
              chosen.includes(scene) && 'border-primary',
            )}
            onPress={() => onPress(scene)}
          >
            <Scene name={scene} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}
