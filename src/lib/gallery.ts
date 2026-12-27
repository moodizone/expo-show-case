import type { Tone } from '@/lib/tones';

export type GalleryCategory = 'party' | 'camping';

export type GalleryTile = {
  id: string;
  title: string;
  emoji: string;
  tone: Tone;
  height: number;
  category: GalleryCategory;
};

/** Puts each tile in the column that is shorter so far. The first column wins when they are equal. */
export function splitColumns<Item extends { height: number }>(items: Item[], gap = 19) {
  const columns: [Item[], Item[]] = [[], []];
  const heights = [0, 0];

  for (const item of items) {
    const column = (heights[1] ?? 0) < (heights[0] ?? 0) ? 1 : 0;
    columns[column].push(item);
    heights[column] = (heights[column] ?? 0) + item.height + gap;
  }
  return columns;
}

/** The wide tile at the top. */
export const FRIENDS: GalleryTile = {
  id: 'friends',
  title: 'Out with friends',
  emoji: '🐰🐻',
  tone: 'coral',
  height: 180,
  category: 'party',
};

export const TILES: GalleryTile[] = [
  {
    id: 'wake',
    title: 'When you wake up',
    emoji: '🐨',
    tone: 'meadow',
    height: 180,
    category: 'camping',
  },
  {
    id: 'sun',
    title: 'Out in the sun',
    emoji: '🐥',
    tone: 'sunglow',
    height: 210,
    category: 'party',
  },
  {
    id: 'nap',
    title: 'Time for a nap',
    emoji: '🐱',
    tone: 'coral',
    height: 210,
    category: 'camping',
  },
];

/** Added one by one with "Add new item". */
export const MORE_TILES: GalleryTile[] = [
  {
    id: 'swim',
    title: 'Ready to swim',
    emoji: '🐳',
    tone: 'cobalt',
    height: 180,
    category: 'camping',
  },
  {
    id: 'dance',
    title: 'On the dance floor',
    emoji: '🐙',
    tone: 'royal',
    height: 210,
    category: 'party',
  },
  {
    id: 'night',
    title: 'Late at night',
    emoji: '🦊',
    tone: 'carrot',
    height: 180,
    category: 'party',
  },
];
