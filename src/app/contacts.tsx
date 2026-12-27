import { useState } from 'react';
import { FlatList, Keyboard, Pressable, View } from 'react-native';

import { MicIcon, PaperclipIcon } from '@/components/app-icons';
import { MissingPage } from '@/components/missing-page';
import { TabScreen, useTabBarSpace } from '@/components/tab-screen';
import { Avatar } from '@/components/ui/avatar';
import { ContactRow } from '@/components/ui/contact-row';
import { SearchBar } from '@/components/ui/search-bar';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { CONTACTS, type ContactSort, fullName, selectContacts } from '@/lib/contacts';

const KIND_ICONS = { voice: MicIcon, attachment: PaperclipIcon };

const SORTS: { value: ContactSort; label: string }[] = [
  { value: 'none', label: 'Newest first' },
  { value: 'first-name', label: 'Sort by first name' },
  { value: 'last-name', label: 'Sort by last name' },
];

export default function Contacts() {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ContactSort>('none');
  const [sorting, setSorting] = useState(false);
  const [missing, setMissing] = useState<string | null>(null);
  const tabBarSpace = useTabBarSpace();

  return (
    <TabScreen tab="contacts">
      <SearchBar
        autoCapitalize="none"
        autoCorrect={false}
        className="px-7 pt-6 pb-4"
        filterLabel="Sort"
        onChangeText={setQuery}
        onFilterPress={() => {
          Keyboard.dismiss();
          setSorting(true);
        }}
        value={query}
      />
      <FlatList
        contentContainerStyle={{ paddingBottom: tabBarSpace }}
        data={selectContacts(CONTACTS, query, sort)}
        keyboardDismissMode="on-drag"
        // The first tap on a row counts, instead of only closing the keyboard.
        keyboardShouldPersistTaps="handled"
        keyExtractor={(contact) => contact.id}
        ListEmptyComponent={
          <Text className="px-7 pt-6 text-center text-muted-foreground">No contacts found</Text>
        }
        renderItem={({ item }) => (
          <ContactRow
            avatar={<Avatar alt="" fallback={item.emoji} tone={item.tone} />}
            message={item.message}
            messageIcon={item.kind && KIND_ICONS[item.kind]}
            name={fullName(item)}
            onPress={() => {
              Keyboard.dismiss();
              setMissing(`Chat with ${item.firstName}`);
            }}
            seen={item.seen}
            separator
            time={item.time}
            unread={item.unread}
          />
        )}
      />

      <Sheet accessibilityLabel="Sort contacts" onOpenChange={setSorting} open={sorting}>
        <View accessibilityRole="radiogroup">
          {SORTS.map(({ label, value }) => (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: value === sort }}
              className="min-h-14 justify-center active:opacity-60"
              key={value}
              onPress={() => {
                setSort(value);
                setSorting(false);
              }}
            >
              <Text
                className={value === sort ? 'text-primary' : undefined}
                variant={value === sort ? 'label' : 'body'}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Sheet>
      <MissingPage onClose={() => setMissing(null)} page={missing} />
    </TabScreen>
  );
}
