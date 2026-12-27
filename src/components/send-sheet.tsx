import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { answerLater, sendMessage } from '@/db/actions';
import { CONTACTS, fullName } from '@/lib/contacts';

type SendSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message: Parameters<typeof sendMessage>[1];
  /** Called with the first name of the person who got it. */
  onSent?: (name: string) => void;
  /** Below the names, such as other things to do with it. */
  children?: ReactNode;
};

/** Sends something to one of your contacts, inside the app. */
export function SendSheet({ children, message, onOpenChange, onSent, open }: SendSheetProps) {
  return (
    <Sheet accessibilityLabel="Send to" onOpenChange={onOpenChange} open={open}>
      <View className="gap-5">
        <Text variant="title">Send to</Text>
        <ScrollView
          className="-mx-2"
          contentContainerClassName="gap-3 px-2"
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {CONTACTS.map((contact) => (
            <Pressable
              accessibilityLabel={fullName(contact)}
              accessibilityRole="button"
              className="w-[68px] items-center gap-2 active:opacity-60"
              key={contact.id}
              onPress={() => {
                sendMessage(contact.id, message);
                answerLater(contact.id, fullName(contact));
                onOpenChange(false);
                onSent?.(contact.firstName);
              }}
            >
              <Avatar alt="" fallback={contact.emoji} tone={contact.tone} />
              <Text numberOfLines={1} variant="small">
                {contact.firstName}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        {children}
      </View>
    </Sheet>
  );
}
