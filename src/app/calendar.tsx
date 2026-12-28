import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { ClockIcon } from '@/components/app-icons';
import { goBack } from '@/components/screen';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Chips } from '@/components/ui/chips';
import { Field } from '@/components/ui/field';
import { Header } from '@/components/ui/header';
import { IconButton } from '@/components/ui/icon-button';
import { IconTile } from '@/components/ui/icon-tile';
import { PlusIcon, SearchIcon } from '@/components/ui/icons';
import { ListRow } from '@/components/ui/list-row';
import { SearchBar } from '@/components/ui/search-bar';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { addEvent, removeEvent } from '@/db/actions';
import { useTable } from '@/db/database';
import type { CalendarEvent } from '@/db/types';
import { monthOf } from '@/lib/calendar-dates';
import { type DayKey, dayKey, relativeDay } from '@/lib/dates';
import { eventsAfter, eventsOn, eventTime, searchEvents } from '@/lib/events';
import { type Tone, toneColor } from '@/lib/tones';

/** Rows under the calendar: those of the chosen day, filled up with the next ones. */
const ROWS = 3;

export default function CalendarPage() {
  const events = useTable('events');
  const today = dayKey();
  const [selected, setSelected] = useState<DayKey>(today);
  const [month, setMonth] = useState(monthOf(today));
  // Null while the search bar is closed.
  const [query, setQuery] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [opened, setOpened] = useState<CalendarEvent | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const tabBarSpace = useTabBarSpace();

  const onDay = eventsOn(events, selected);
  const rows = query?.trim()
    ? searchEvents(events, query)
    : [...onDay, ...eventsAfter(events, selected).slice(0, Math.max(ROWS - onDay.length, 0))];
  // A longer event on the chosen day gets a band over all its days.
  const long = onDay.find(({ end }) => end);

  const show = (day: DayKey) => {
    setSelected(day);
    setMonth(monthOf(day));
  };

  return (
    <TabScreen tab="home" variant="circle">
      <Header
        actions={
          <>
            <IconButton
              accessibilityLabel={query === null ? 'Search' : 'Close the search'}
              icon={SearchIcon}
              onPress={() => setQuery(query === null ? '' : null)}
              size="xs"
              variant="ghost"
            />
            <IconButton
              accessibilityLabel="Add an event"
              icon={PlusIcon}
              onPress={() => setAdding(true)}
              size="xs"
              variant="primary"
            />
          </>
        }
        onBack={goBack}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: tabBarSpace }}
        keyboardShouldPersistTaps="handled"
      >
        {query === null ? (
          <Calendar
            events={events.map(({ end, start, tone }) => ({ start, end, color: toneColor(tone) }))}
            highlight={long?.end ? { start: long.start, end: long.end } : undefined}
            month={month}
            onMonthChange={setMonth}
            onSelectedChange={show}
            selected={selected}
            today={today}
          />
        ) : (
          <SearchBar
            autoCorrect={false}
            autoFocus
            className="px-7 pt-2 pb-5"
            label="Search events"
            onChangeText={setQuery}
            value={query}
          />
        )}
        {query === null && onDay.length === 0 ? (
          <Text className="bg-card px-4 pb-4 text-muted-foreground">
            {`Nothing on ${relativeDay(selected, today)}. Coming up:`}
          </Text>
        ) : null}
        {query?.trim() && rows.length === 0 ? (
          <Text className="px-7 pt-6 text-center text-muted-foreground">No events found</Text>
        ) : null}
        <View className="bg-card">
          {rows.map((event) => (
            <ListRow
              description={eventTime(event, today)}
              key={event.id}
              onPress={() => {
                setOpened(event);
                setSheetOpen(true);
              }}
              separator="edge"
              startSlot={
                <View className="h-10 justify-center">
                  <IconTile icon={ClockIcon} size="sm" tone={event.tone} variant="solid" />
                </View>
              }
              title={event.title}
            />
          ))}
        </View>
      </ScrollView>

      <Sheet accessibilityLabel={opened?.title ?? ''} onOpenChange={setSheetOpen} open={sheetOpen}>
        <View className="gap-6">
          <View className="gap-2">
            <Text variant="title">{opened?.title}</Text>
            <Text className="text-muted-foreground">{opened && eventTime(opened, today)}</Text>
            {opened?.description ? <Text className="leading-6">{opened.description}</Text> : null}
          </View>
          <View className="gap-3">
            <Button
              onPress={() => {
                if (opened) show(opened.start);
                setQuery(null);
                setSheetOpen(false);
              }}
            >
              Show in the calendar
            </Button>
            <Button
              onPress={() => {
                if (opened) removeEvent(opened.id);
                setSheetOpen(false);
              }}
              variant="ghost"
            >
              Delete
            </Button>
          </View>
        </View>
      </Sheet>
      <AddEvent day={selected} onOpenChange={setAdding} open={adding} today={today} />
    </TabScreen>
  );
}

const TIMES = ['All day', '9:00 AM', '12:30 PM', '3:00 PM', '6:00 PM', '8:00 PM'];
const COLORS: { value: Tone; label: string }[] = [
  { value: 'meadow', label: 'Green' },
  { value: 'coral', label: 'Red' },
  { value: 'sunglow', label: 'Yellow' },
  { value: 'cobalt', label: 'Blue' },
  { value: 'royal', label: 'Purple' },
];

type AddEventProps = {
  day: DayKey;
  today: DayKey;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function AddEvent({ day, onOpenChange, open, today }: AddEventProps) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('9:00 AM');
  const [tone, setTone] = useState<Tone>('meadow');

  return (
    <Sheet accessibilityLabel="Add an event" onOpenChange={onOpenChange} open={open}>
      <View className="gap-6">
        <Text variant="title">{`Add to ${relativeDay(day, today)}`}</Text>
        <Field
          label="What is happening?"
          onChangeText={setTitle}
          startSlot={<IconTile icon={ClockIcon} tone={tone} />}
          value={title}
        />
        <Chips
          accessibilityLabel="Time"
          onValueChange={setTime}
          options={TIMES.map((value) => ({ value, label: value }))}
          value={time}
        />
        <Chips accessibilityLabel="Colour" onValueChange={setTone} options={COLORS} value={tone} />
        <Button
          className="disabled:opacity-50"
          disabled={!title.trim()}
          onPress={() => {
            addEvent({
              title: title.trim(),
              start: day,
              time: time === 'All day' ? undefined : time,
              tone,
            });
            onOpenChange(false);
            setTitle('');
          }}
        >
          Add
        </Button>
      </View>
    </Sheet>
  );
}
