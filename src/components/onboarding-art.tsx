import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// Drawn for this app. The design's own pictures are left out because their licence is unclear.
const SCENES = {
  meadow: {
    sky: ['#d4f5e9', '#40df9f'],
    sun: { cx: 210, cy: 120, r: 38, color: '#ffc542' },
    layers: [
      { d: 'M0 250C60 200 120 210 180 245S270 270 305 225V440H0z', color: '#3dd598' },
      { d: 'M0 310C80 260 150 300 210 315S280 310 305 290V440H0z', color: '#25c685' },
      { d: 'M0 370C70 335 170 385 305 345V440H0z', color: '#286053' },
    ],
  },
  sea: {
    sky: ['#163e72', '#0062ff'],
    sun: { cx: 95, cy: 115, r: 32, color: '#e3eeff' },
    layers: [
      { d: 'M0 270q38-22 76 0t76 0 76 0 77 0V440H0z', color: '#3b86ff' },
      { d: 'M0 320q50 24 102 0t102 0 101 0V440H0z', color: '#005df2' },
      { d: 'M0 375q38-20 76 0t76 0 76 0 77 0V440H0z', color: '#163e72' },
    ],
  },
  mountains: {
    sky: ['#ff974a', '#ffc542'],
    sun: { cx: 152, cy: 190, r: 46, color: '#ffefe3' },
    layers: [
      { d: 'M0 290L70 200l50 60 65-90 60 85 60-45V440H0z', color: '#ff575f' },
      { d: 'M0 340l55-60 60 55 70-75 65 70 55-40V440H0z', color: '#755fe2' },
      { d: 'M0 390l80-50 70 40 80-50 75 45V440H0z', color: '#393d69' },
    ],
  },
} as const;

export type SceneName = keyof typeof SCENES;

export function OnboardingArt({ height, scene }: { height: number; scene: SceneName }) {
  const { layers, sky, sun } = SCENES[scene];

  return (
    <View className="rounded-card bg-card shadow-card" style={{ height }}>
      <View className="flex-1 overflow-hidden rounded-card">
        <Svg height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 305 440" width="100%">
          <Defs>
            <LinearGradient id={`${scene}-sky`} x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={sky[0]} />
              <Stop offset="1" stopColor={sky[1]} />
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${scene}-sky)`} height={440} width={305} />
          <Circle cx={sun.cx} cy={sun.cy} fill={sun.color} r={sun.r} />
          {layers.map((layer) => (
            <Path d={layer.d} fill={layer.color} key={layer.d} />
          ))}
        </Svg>
      </View>
    </View>
  );
}
