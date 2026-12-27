import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { CutleryIcon } from '@/components/app-icons';
import { Scene, StreetMap } from '@/components/scene';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { BookedCard } from '@/components/ui/booked-card';
import { Button } from '@/components/ui/button';
import { PlaceCard } from '@/components/ui/place-card';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { addEvent, removeEvent } from '@/db/actions';
import { useTable } from '@/db/database';
import type { CalendarEvent } from '@/db/types';
import { addDays, dayKey } from '@/lib/dates';
import { bookingTitle, eventsAfter } from '@/lib/events';

const GAP = 17;
const MARGIN = 28;

export default function FeedMap() {
  const today = dayKey();
  const bookings = eventsAfter(useTable('events'), addDays(today, -1)).filter(
    ({ booking }) => booking,
  );
  const [mapOpen, setMapOpen] = useState(false);
  const [chosen, setChosen] = useState<CalendarEvent | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const tabBarSpace = useTabBarSpace();
  const cardWidth = useWindowDimensions().width - MARGIN * 2;

  return (
    <TabScreen tab="home" variant="circle">
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarSpace }}>
        <View className="px-7 pt-[50px]">
          <Text className="mb-5 ms-[3px]" variant="display">
            Feed
          </Text>
          <PlaceCard
            description="American kitchen"
            distance="2.1 km"
            duration="25 - 30 min"
            expandLabel="Open the map"
            icon={CutleryIcon}
            image={<StreetMap />}
            onExpandPress={() => setMapOpen(true)}
            rating="4.9"
            title="Corner Diner"
          />
        </View>
        {bookings.length > 0 ? (
          <ScrollView
            // Room for the shadows, which a scroll view cuts off.
            contentContainerStyle={{ gap: GAP, paddingHorizontal: MARGIN, paddingVertical: 24 }}
            decelerationRate="fast"
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={cardWidth + GAP}
          >
            {bookings.map((booking) => (
              <View key={booking.id} style={{ width: cardWidth }}>
                <BookedCard
                  description={booking.description}
                  image={
                    booking.booking?.scene ? (
                      <Scene name={booking.booking.scene} />
                    ) : (
                      booking.booking?.emoji
                    )
                  }
                  moreLabel={`More about ${booking.title}`}
                  onMorePress={() => {
                    setChosen(booking);
                    setSheetOpen(true);
                  }}
                  title={bookingTitle(booking, today)}
                />
              </View>
            ))}
          </ScrollView>
        ) : (
          <Text className="px-7 pt-8 text-center text-muted-foreground">Nothing booked</Text>
        )}
      </ScrollView>

      <Sheet accessibilityLabel="Map" onOpenChange={setMapOpen} open={mapOpen}>
        <View className="gap-6">
          <View
            accessibilityLabel="Map of the streets around Corner Diner"
            accessibilityRole="image"
            accessible
            className="h-[360px] overflow-hidden rounded-card bg-meadow-300"
          >
            <StreetMap />
          </View>
          <Button
            onPress={() => {
              addEvent({
                title: 'Dinner at Corner Diner',
                description: 'A table for two. American kitchen, 2.1 km from you.',
                start: today,
                time: '9:00 PM',
                tone: 'carrot',
                booking: { emoji: '🍔' },
              });
              setMapOpen(false);
            }}
          >
            Book a table for tonight
          </Button>
          <Button onPress={() => setMapOpen(false)} variant="secondary">
            Close the map
          </Button>
        </View>
      </Sheet>

      <Sheet accessibilityLabel={chosen?.title ?? ''} onOpenChange={setSheetOpen} open={sheetOpen}>
        <View className="gap-6">
          <View className="gap-2">
            <Text variant="title">{chosen?.title}</Text>
            <Text className="text-muted-foreground">{chosen?.description}</Text>
          </View>
          <Button
            onPress={() => {
              if (chosen) removeEvent(chosen.id);
              setSheetOpen(false);
            }}
            variant="secondary"
          >
            Cancel this booking
          </Button>
        </View>
      </Sheet>
    </TabScreen>
  );
}
