import Svg, { Circle, Path } from 'react-native-svg';

type FaceIconProps = { color?: string; size?: number };

const FACE = 'M21 24v6M43 24v6M33 24v12h-3.500M22 43c6 5.500 14 5.500 20 0';
const CORNERS =
  'M4 18V11a7 7 0 017-7h7M46 4h7a7 7 0 017 7v7M60 46v7a7 7 0 01-7 7h-7M18 60h-7a7 7 0 01-7-7v-7';

/** A face between the corners of a camera frame. */
export function FaceScanIcon({ color, size = 62 }: FaceIconProps) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 64 64" width={size}>
      <Path
        d={`${CORNERS}${FACE}`}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={3}
      />
    </Svg>
  );
}

export function FaceIcon({ color, size = 62 }: FaceIconProps) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 64 64" width={size}>
      <Circle cx={32} cy={32} r={30} stroke={color} strokeWidth={3} />
      <Path d={FACE} stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} />
    </Svg>
  );
}
