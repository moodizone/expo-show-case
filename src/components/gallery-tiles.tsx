import { useState } from 'react';
import { View } from 'react-native';

import { AddCard } from '@/components/ui/add-card';
import { Button } from '@/components/ui/button';
import { PromoCard } from '@/components/ui/promo-card';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { updateTable, useTable } from '@/db/database';
import {
  FRIENDS,
  type GalleryCategory,
  type GalleryTile,
  MORE_TILES,
  splitColumns,
  TILES,
} from '@/lib/gallery';

const ALL_TILES = [FRIENDS, ...TILES, ...MORE_TILES];
const ADD = { id: 'add', height: 180 } as const;

/** Coloured tiles in two columns, below one wide tile. You can add tiles and remove them again. */
export function GalleryTiles({ category }: { category?: GalleryCategory }) {
  const ids = useTable('gallery');
  const tiles = ids.flatMap((id) => ALL_TILES.find((tile) => tile.id === id) ?? []);
  const [opened, setOpened] = useState<GalleryTile | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const shown = category ? tiles.filter((tile) => tile.category === category) : tiles;
  const next = ALL_TILES.find(
    (tile) => !tiles.includes(tile) && (!category || tile.category === category),
  );
  const small = shown.filter((tile) => tile !== FRIENDS);

  const open = (tile: GalleryTile) => {
    setOpened(tile);
    setSheetOpen(true);
  };

  return (
    <View className="gap-[19px]">
      {shown.includes(FRIENDS) ? (
        <PromoCard
          image={
            <View className="flex-1 items-end justify-end pe-3 pb-2">
              <Text className="text-[76px] leading-[92px]">{FRIENDS.emoji}</Text>
            </View>
          }
          onPress={() => open(FRIENDS)}
          shapes
          title={FRIENDS.title}
          tone={FRIENDS.tone}
        />
      ) : null}
      <View className="flex-row gap-[19px]">
        {splitColumns<GalleryTile | typeof ADD>(next ? [...small, ADD] : small).map(
          (column, index) => (
            <View className="flex-1 gap-[19px]" key={index === 0 ? 'start' : 'end'}>
              {column.map((tile) =>
                'title' in tile ? (
                  <Tile key={tile.id} onPress={open} tile={tile} />
                ) : (
                  <AddCard
                    key={tile.id}
                    label="Add new item"
                    onPress={() => next && updateTable('gallery', (all) => [...all, next.id])}
                  />
                ),
              )}
            </View>
          ),
        )}
      </View>

      <Sheet accessibilityLabel={opened?.title ?? ''} onOpenChange={setSheetOpen} open={sheetOpen}>
        <View className="items-center gap-4">
          <Text className="text-[88px] leading-[104px]">{opened?.emoji}</Text>
          <Text variant="title">{opened?.title}</Text>
          <Button
            className="mt-2 self-stretch"
            onPress={() => {
              updateTable('gallery', (all) => all.filter((id) => id !== opened?.id));
              setSheetOpen(false);
            }}
            variant="secondary"
          >
            Remove from the gallery
          </Button>
        </View>
      </Sheet>
    </View>
  );
}

function Tile({ onPress, tile }: { onPress: (tile: GalleryTile) => void; tile: GalleryTile }) {
  return (
    <View style={{ height: tile.height }}>
      <PromoCard
        className="flex-1"
        image={
          <View className="flex-1 items-center justify-end">
            <Text className="text-[80px] leading-[96px]">{tile.emoji}</Text>
          </View>
        }
        onPress={() => onPress(tile)}
        title={tile.title}
        tone={tile.tone}
      />
    </View>
  );
}
