import Svg, { Circle, Path } from 'react-native-svg';

/** Icons drawn for this app. */
export type AppIconProps = { color?: string; size?: number };

function Shape({ color, d, size = 24 }: AppIconProps & { d: string }) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path clipRule="evenodd" d={d} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

const HEART = 'M12 21C5 16.5 3 13 3 9.5A4.7 4.7 0 0112 7.2 4.7 4.7 0 0121 9.5C21 13 19 16.5 12 21z';
const HOME = 'M3 10.5 12 3l9 7.5V19a2 2 0 01-2 2h-3.5v-5a3.5 3.5 0 00-7 0v5H5a2 2 0 01-2-2z';
const MESSAGE =
  'M6 3.5h12a3 3 0 013 3v8a3 3 0 01-3 3H8L3 21V6.5a3 3 0 013-3zM8 9.2a1.4 1.4 0 100 2.8 1.4 1.4 0 000-2.8zm4 0a1.4 1.4 0 100 2.8 1.4 1.4 0 000-2.8zm4 0a1.4 1.4 0 100 2.8 1.4 1.4 0 000-2.8z';
const BELL =
  'M12 2a6 6 0 016 6v4l2.5 4.5c-5 2-12 2-17 0L6 12V8a6 6 0 016-6zM9.5 19.7h5a2.5 2.5 0 01-5 0z';
const STAR = 'M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7-5.9-3.3-5.9 3.3 1.3-6.7L2.5 9.5l6.6-.8z';
const BOOKMARK = 'M7.5 3h9A1.5 1.5 0 0118 4.5V21l-6-4.5L6 21V4.5A1.5 1.5 0 017.5 3z';
const MINUS = 'M5 10.5h14a1.5 1.5 0 010 3H5a1.5 1.5 0 010-3z';
const BAG = 'M7 9V7a5 5 0 0110 0v2h2.5L22 21.5H2L4.5 9zM9 9h6V7a3 3 0 00-6 0z';
const CARD =
  'M4 4h16a3 3 0 013 3v1H1V7a3 3 0 013-3zM1 10h22v7a3 3 0 01-3 3H4a3 3 0 01-3-3zM13 15v2h6v-2z';
const CHATS =
  'M10 3c5 0 9 3 9 7s-4 7-9 7c-1.2 0-2.4-.2-3.4-.5L2 18l1-4c-1.3-1.1-2-2.5-2-4 0-4 4-7 9-7zM21 10.500c1.3 1 2 2.3 2 3.7 0 1.3-.6 2.5-1.5 3.400l.8 3.4-4-1.200c-4 1-7.8-.2-9.3-1.8 6.5 0 11.5-3 12-7.500z';
const FLAME =
  'M12.5 2c.5 4 5.5 6 5.5 12a6 6 0 01-12 0c0-2.5 1.2-4 2.3-5.5.3 1.4.9 2 1.7 2.3C9.7 7.5 10.5 4.5 12.5 2z';
const PIN =
  'M12 2.5a7 7 0 017 7c0 5-4.5 9-7 12-2.5-3-7-7-7-12a7 7 0 017-7zM12 7a2.5 2.5 0 100 5 2.5 2.5 0 000-5z';

export const HeartIcon = (props: AppIconProps) => <Shape d={HEART} {...props} />;
export const HomeIcon = (props: AppIconProps) => <Shape d={HOME} {...props} />;
export const MinusIcon = (props: AppIconProps) => <Shape d={MINUS} {...props} />;
export const MessageIcon = (props: AppIconProps) => <Shape d={MESSAGE} {...props} />;
export const BellIcon = (props: AppIconProps) => <Shape d={BELL} {...props} />;
export const StarIcon = (props: AppIconProps) => <Shape d={STAR} {...props} />;
export const BookmarkIcon = (props: AppIconProps) => <Shape d={BOOKMARK} {...props} />;
export const BagIcon = (props: AppIconProps) => <Shape d={BAG} {...props} />;
export const CardIcon = (props: AppIconProps) => <Shape d={CARD} {...props} />;
export const ChatsIcon = (props: AppIconProps) => <Shape d={CHATS} {...props} />;
export const FlameIcon = (props: AppIconProps) => <Shape d={FLAME} {...props} />;
export const PinIcon = (props: AppIconProps) => <Shape d={PIN} {...props} />;

/** Eight teeth around a ring: a dashed circle on top of a thick one. */
export function GearIcon({ color, size = 24 }: AppIconProps) {
  const tooth = (Math.PI * 2 * 8.5) / 16;
  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M12 3.5a8.5 8.5 0 010 17 8.5 8.5 0 010-17"
        stroke={color}
        strokeDasharray={[tooth, tooth]}
        strokeDashoffset={tooth / 2}
        strokeWidth={3.5}
      />
      <Path d="M12 6.500a5.5 5.5 0 010 11 5.5 5.5 0 010-11" stroke={color} strokeWidth={5} />
    </Svg>
  );
}

export function MicIcon({ color, size = 24 }: AppIconProps) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path d="M12 3a3.5 3.5 0 013.5 3.5v5a3.5 3.5 0 01-7 0v-5A3.5 3.5 0 0112 3z" fill={color} />
      <Path
        d="M5 11.5a7 7 0 0014 0M12 18.5V21M8.5 21h7"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={2}
      />
    </Svg>
  );
}

export function PaperclipIcon({ color, size = 24 }: AppIconProps) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M18 7.5V16a6 6 0 01-12 0V6.5a4 4 0 018 0V15a2 2 0 01-4 0V8"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={2}
      />
    </Svg>
  );
}

export function CutleryIcon({ color, size = 24 }: AppIconProps) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path d="M10 3v18H8v-7H5C5 9 7 4 10 3z" fill={color} />
      <Path
        d="M16.5 21v-9M13.5 3.5V8a3 3 0 006 0V3.5M16.5 3.5V8"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={2}
      />
    </Svg>
  );
}

export function TruckIcon({ color, size = 24 }: AppIconProps) {
  return (
    <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M6 6h9v10H9.5M15 9h4l3 3.5V16h-1.5M2 9h5M1 12h5M5 16h.5"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.6}
      />
      <Circle cx={7.5} cy={17} r={2} stroke={color} strokeWidth={1.6} />
      <Circle cx={18.5} cy={17} r={2} stroke={color} strokeWidth={1.6} />
    </Svg>
  );
}
