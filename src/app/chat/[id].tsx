import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SendIcon } from '@/components/app-icons';
import { NotFound } from '@/components/not-found';
import { Scene } from '@/components/scene';
import { ScenePicker } from '@/components/scene-picker';
import { goBack } from '@/components/screen';
import { Avatar } from '@/components/ui/avatar';
import { ChatBubble } from '@/components/ui/chat-bubble';
import { CommentField } from '@/components/ui/comment-field';
import { Header } from '@/components/ui/header';
import { IconButton } from '@/components/ui/icon-button';
import { Sheet } from '@/components/ui/sheet';
import { Text } from '@/components/ui/text';
import { Waveform } from '@/components/ui/waveform';
import { answerLater, enterChat, sendMessage } from '@/db/actions';
import { useTable } from '@/db/database';
import type { Message } from '@/db/types';
import { CONTACTS, type Contact, fullName } from '@/lib/contacts';
import { clock, dayKey, relativeDay } from '@/lib/dates';
import { useBottomSpace } from '@/lib/keyboard';
import { formatDuration } from '@/lib/waveform-samples';

export default function ChatPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const contact = CONTACTS.find((item) => item.id === id);
  return contact ? <Chat contact={contact} key={id} /> : <NotFound what="chat" />;
}

function Chat({ contact }: { contact: Contact }) {
  const messages = useTable('messages').filter(({ contactId }) => contactId === contact.id);
  const [text, setText] = useState('');
  const [attaching, setAttaching] = useState(false);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const bottomSpace = useBottomSpace();

  useEffect(() => enterChat(contact.id), [contact.id]);

  const send = (values: Pick<Message, 'text' | 'scene'>) => {
    sendMessage(contact.id, values);
    answerLater(contact.id, fullName(contact));
  };
  const sendText = () => {
    if (!text.trim()) return;
    send({ text: text.trim() });
    setText('');
  };

  return (
    <View className="flex-1 bg-background bg-linear-to-br from-background to-background-end">
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <Header
          actions={
            <Avatar alt="" className="h-10 w-10" fallback={contact.emoji} tone={contact.tone} />
          }
          onBack={goBack}
          title={contact.firstName}
        />
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView
            contentContainerClassName="grow justify-end gap-3 px-7 pt-4 pb-5"
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
            ref={list}
          >
            {messages.map((message, i) => {
              const day = dayKey(new Date(message.createdAt));
              const before = messages[i - 1];
              const isNewDay = !before || dayKey(new Date(before.createdAt)) !== day;
              return (
                <View className="gap-3" key={message.id}>
                  {isNewDay ? (
                    <Text className="self-center py-2 text-muted-foreground" variant="small">
                      {relativeDay(day)}
                    </Text>
                  ) : null}
                  <Bubble message={message} />
                </View>
              );
            })}
          </ScrollView>
          <View
            className="flex-row items-center gap-3 rounded-t-card bg-card px-7 pt-4 shadow-card"
            style={{ paddingBottom: bottomSpace + 14 }}
          >
            <CommentField
              attachLabel="Send a picture"
              className="flex-1"
              label="Write a message…"
              onAttachPress={() => setAttaching(true)}
              onChangeText={setText}
              onSubmitEditing={sendText}
              // Keeps the keyboard open for the next message.
              submitBehavior="submit"
              value={text}
            />
            <IconButton
              accessibilityLabel="Send"
              icon={SendIcon}
              iconSize={20}
              onPress={sendText}
              size="xs"
              variant="primary"
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Sheet accessibilityLabel="Send a picture" onOpenChange={setAttaching} open={attaching}>
        <View className="gap-5">
          <Text variant="title">Send a picture</Text>
          <ScenePicker
            onPress={(scene) => {
              send({ text: '', scene });
              setAttaching(false);
            }}
          />
        </View>
      </Sheet>
    </View>
  );
}

function Bubble({ message }: { message: Message }) {
  const { createdAt, fromMe, recordingId, scene, text } = message;
  const recording = useTable('recordings').find(({ id }) => id === recordingId);

  return (
    <ChatBubble
      fromMe={fromMe}
      // Attachments from the mock data only have a text for the list of contacts.
      text={(recording || scene) && ['Voice message', 'Photo'].includes(text) ? undefined : text}
      time={clock(new Date(createdAt))}
    >
      {scene ? (
        <View className="h-36 w-52 overflow-hidden rounded-lg">
          <Scene name={scene} />
        </View>
      ) : null}
      {recording ? (
        <Pressable
          accessibilityLabel={`Voice message, ${formatDuration(recording.duration)}`}
          accessibilityRole="button"
          className="w-52 gap-2 active:opacity-70"
          onPress={() => router.push(`/recordings/${recording.id}`)}
        >
          <Waveform
            color={fromMe ? '--color-primary-foreground' : '--color-primary'}
            progress={1}
            samples={recording.samples}
          />
          <Text className={fromMe ? 'text-primary-foreground' : undefined} variant="small">
            {formatDuration(recording.duration)}
          </Text>
        </Pressable>
      ) : null}
    </ChatBubble>
  );
}
