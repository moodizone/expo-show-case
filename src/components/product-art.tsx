import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Garment, Product } from '@/lib/store';

type Part = { d: string; fill?: 'color' | 'shade' | 'white'; line?: boolean };

// Drawn for this app. The design's own photos of people are left out because their licence is unclear.
const GARMENTS: Record<Garment, { viewBox: string; parts: Part[] }> = {
  hoodie: {
    viewBox: '0 0 200 210',
    parts: [
      {
        d: 'M62 52C40 58 30 72 24 98L6 176c-1 6 2 9 7 10l18 3c5 0 7-2 8-6l13-50zM138 52c22 6 32 20 38 46l18 78c1 6-2 9-7 10l-18 3c-5 0-7-2-8-6l-13-50z',
        fill: 'shade',
      },
      {
        d: 'M66 50c10 10 58 10 68 0 12 4 18 12 18 26v116c0 6-4 9-10 9H58c-6 0-10-3-10-9V76c0-14 6-22 18-26z',
      },
      { d: 'M100 8c26 0 40 16 40 40 0 14-18 26-40 26S60 62 60 48C60 24 74 8 100 8z' },
      {
        d: 'M100 20c17 0 26 11 26 27 0 9-11 17-26 17s-26-8-26-17c0-16 9-27 26-27z',
        fill: 'shade',
      },
      {
        d: 'M72 132h56l12 34v8H60v-8zM48 188h104v4c0 6-4 9-10 9H58c-6 0-10-3-10-9z',
        fill: 'shade',
      },
      { d: 'M88 66v34M112 66v28', fill: 'white', line: true },
    ],
  },
  shirt: {
    viewBox: '0 0 200 210',
    parts: [
      {
        d: 'M58 34L14 62c-4 3-5 7-3 11l14 30c2 4 6 5 10 3l21-11zM142 34l44 28c4 3 5 7 3 11l-14 30c-2 4-6 5-10 3l-21-11z',
        fill: 'shade',
      },
      { d: 'M58 34l18-8c6 16 42 16 48 0l18 8 6 40v112c0 6-4 9-10 9H62c-6 0-10-3-10-9V74z' },
      { d: 'M76 26c6 16 42 16 48 0l7 3c-9 25-53 25-62 0z', fill: 'shade' },
      { d: 'M112 86h22v24c0 4-22 4-22 0z', fill: 'shade' },
    ],
  },
  dress: {
    viewBox: '0 0 200 210',
    parts: [
      { d: 'M70 14v34M130 14v34', line: true },
      { d: 'M64 42c14 12 58 12 72 0 4 24-2 38-8 50H72c-6-12-12-26-8-50z' },
      { d: 'M72 92h56c10 34 28 66 42 96-40 16-100 16-140 0 14-30 32-62 42-96z' },
      { d: 'M71 88h58l4 14H67z', fill: 'shade' },
      { d: 'M82 112l-18 80M100 112v86M118 112l18 80', fill: 'shade', line: true },
    ],
  },
  shoe: {
    viewBox: '0 0 220 210',
    parts: [
      {
        d: 'M24 82c14 10 34 8 48-6 4-4 10-4 14 0l36 36c14 12 34 14 56 18 18 4 28 14 28 32H22c-6-26-8-54 2-80z',
      },
      { d: 'M24 82c14 10 34 8 48-6l10 12c-16 18-40 22-61 14z', fill: 'shade' },
      { d: 'M20 158h188c2 14-4 22-16 22H36c-10 0-16-8-16-22z', fill: 'white' },
      { d: 'M20 158h188l-1 9H21z', fill: 'shade' },
      { d: 'M94 98l16-12M108 111l16-12M124 122l14-13', fill: 'white', line: true },
      { d: 'M30 140c30 8 70-2 96-14', fill: 'white', line: true },
    ],
  },
};

type ProductArtProps = {
  product: Pick<Product, 'color' | 'garment' | 'shade'>;
  /** Space around the drawing. */
  className?: string;
};

/** A flat drawing of a piece of clothing, in the product's own colours. */
export function ProductArt({ className, product }: ProductArtProps) {
  const { parts, viewBox } = GARMENTS[product.garment];
  const fills = { color: product.color, shade: product.shade, white: '#ffffff' };

  return (
    <View className={`flex-1 ${className ?? ''}`}>
      <Svg height="100%" viewBox={viewBox} width="100%">
        {parts.map(({ d, fill = 'color', line }) =>
          line ? (
            <Path
              d={d}
              fill="none"
              key={d}
              stroke={fills[fill]}
              strokeLinecap="round"
              strokeWidth={4}
            />
          ) : (
            <Path d={d} fill={fills[fill]} key={d} />
          ),
        )}
      </Svg>
    </View>
  );
}
