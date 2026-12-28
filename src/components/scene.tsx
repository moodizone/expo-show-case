import { useId } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// Drawn for this app. The design's own pictures are left out because their licence is unclear.
const SCENES = {
  hills: {
    sky: ['#8fd3f4', '#e8f8ef'],
    sun: { cx: 225, cy: 130, r: 30, color: '#fff6d6' },
    layers: [
      ['M0 250C70 190 130 215 190 235S280 240 320 200V440H0z', '#8bd8b0'],
      ['M0 300C80 240 150 290 215 300S290 290 320 270V440H0z', '#4fc38a'],
      ['M0 365C80 320 180 380 320 330V440H0z', '#2c8a62'],
    ],
  },
  canyon: {
    sky: ['#ffd08a', '#ff9f6b'],
    sun: { cx: 95, cy: 140, r: 34, color: '#fff1d0' },
    layers: [
      ['M0 270L45 200h50l20 45 50-95h60l25 100 70-40V440H0z', '#e0694f'],
      ['M0 330l60-45 55 30 70-60 60 55 75-35V440H0z', '#b8433f'],
      ['M0 385l90-35 90 25 140-40V440H0z', '#6d2b3a'],
    ],
  },
  lake: {
    sky: ['#5b86e5', '#c5dbff'],
    sun: { cx: 235, cy: 120, r: 26, color: '#ffffff' },
    layers: [
      ['M0 260L60 150l45 60 60-105 70 110 45-50 40 60V440H0z', '#4a5fa8'],
      ['M0 300q80-24 160 0t160 0V440H0z', '#3d8fd6'],
      ['M0 370c90-30 200 25 320-15V440H0z', '#1f4e79'],
    ],
  },
  stream: {
    sky: ['#cdeccb', '#7cc79a'],
    sun: { cx: 170, cy: 150, r: 44, color: '#f3ffd9' },
    layers: [
      ['M0 90l40 120 34-90 40 120 46-70 44 70 40-120 36 90 40-110V440H0z', '#3f9a6c'],
      ['M0 270c70-40 120-6 160 6s110-40 160-10V440H0z', '#2a7553'],
      [
        'M150 262h34c10 40-50 60-20 100s60 40 70 78H70c0-60 70-60 74-104 2-28-6-40 6-74z',
        '#a9e6f5',
      ],
    ],
  },
  coast: {
    sky: ['#fbc7d4', '#9796f0'],
    sun: { cx: 90, cy: 190, r: 32, color: '#fff3e0' },
    layers: [
      ['M0 240h320v200H0z', '#4f7fd6'],
      ['M320 150c-60 10-70 60-110 70s-40 50-90 60l200 60z', '#47508f'],
      ['M0 340q60-26 120 0t200-6V440H0z', '#f3c98b'],
    ],
  },
  terraces: {
    sky: ['#d8f0ff', '#fdf3cf'],
    sun: { cx: 70, cy: 125, r: 24, color: '#ffe08a' },
    layers: [
      ['M0 220L90 140l70 60 80-80 80 90V440H0z', '#9ccfa6'],
      ['M0 280c80-40 160 10 320-40V440H0z', '#c5d96b'],
      ['M0 325c90-34 190 14 320-30V440H0z', '#93bd4a'],
      ['M0 372c100-30 200 16 320-24V440H0z', '#5f9a3c'],
    ],
  },
} as const;

export type SceneName = keyof typeof SCENES;

/** A landscape that fills its parent. */
export function Scene({ name }: { name: SceneName }) {
  const id = useId();
  const { layers, sky, sun } = SCENES[name];

  return (
    <Svg height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 440" width="100%">
      <Defs>
        <LinearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={sky[0]} />
          <Stop offset="1" stopColor={sky[1]} />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${id})`} height={440} width={320} />
      <Circle cx={sun.cx} cy={sun.cy} fill={sun.color} r={sun.r} />
      {layers.map(([d, fill]) => (
        <Path d={d} fill={fill} key={d} />
      ))}
    </Svg>
  );
}

/** White streets on a see-through background, so the card's colour shows. */
export function StreetMap() {
  return (
    <Svg height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 271 156" width="100%">
      <G fill="none" opacity={0.55} stroke="#ffffff" strokeWidth={1}>
        <Path d="M0 18l60-18M0 36L96 6M0 54l110-34M0 72l118-38M14 0l34 74M36 0l30 66M58 0l28 58M80 0l22 48" />
        <Path d="M170 0l10 40M192 0l6 46M214 0l2 52M236 0l-2 56M258 0l-6 60M160 14l111 6M164 28l107 8M170 42l101 10" />
        <Path d="M0 112l70-6M0 128l84-10M0 144l96-14M20 156l-6-48M44 156l-8-52M68 156L56 104M92 156L76 104" />
        <Path d="M176 156l-18-46M198 156l-18-52M220 156l-16-56M242 156l-14-58M264 156l-14-60M160 112l111-22M168 128l103-20M174 144l97-20" />
      </G>
      <G fill="none" opacity={0.9} stroke="#ffffff" strokeLinecap="round">
        <Path d="M0 92C50 84 92 92 128 76S200 62 271 72" strokeWidth={4} />
        <Path d="M112 0c6 30 2 52 22 78s14 52 22 78" strokeWidth={3} />
        <Path d="M271 8C226 24 196 40 134 78S46 126 24 156" strokeWidth={2.5} />
      </G>
    </Svg>
  );
}
