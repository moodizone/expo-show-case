import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { HomeIcon, MessageIcon, StarIcon, TrashIcon, UndoIcon } from '@/components/app-icons';
import { NotFound } from '@/components/not-found';
import { goBack } from '@/components/screen';
import { SendSheet } from '@/components/send-sheet';
import { IconButton } from '@/components/ui/icon-button';
import { CloseIcon, PauseIcon, PlayIcon } from '@/components/ui/icons';
import { RadialMenu } from '@/components/ui/radial-menu';
import { Text } from '@/components/ui/text';
import { type TrimRange, WaveformTrimmer } from '@/components/ui/waveform-trimmer';
import { newRecordingTitle, removeRecording, saveRecording } from '@/db/actions';
import { useTable } from '@/db/database';
import type { Recording } from '@/db/types';
import { cropRecording, cutRecording } from '@/lib/recording';
import { formatDuration } from '@/lib/waveform-samples';

export default function EditingPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recording = useTable('recordings').find((item) => item.id === id);
  return recording ? <Editing key={id} recording={recording} /> : <NotFound what="recording" />;
}

type Sound = Pick<Recording, 'samples' | 'duration'>;

/** The middle third, as in the design. */
const middle = (duration: number): TrimRange => ({ start: duration / 3, end: (duration * 2) / 3 });

function Editing({ recording }: { recording: Recording }) {
  const [sound, setSound] = useState<Sound>(recording);
  const [earlier, setEarlier] = useState<Sound[]>([]);
  const [range, setRange] = useState(() => middle(recording.duration));
  const [position, setPosition] = useState(recording.duration * 0.8);
  const [playing, setPlaying] = useState(false);
  const [menuOpen, setMenuOpen] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const insets = useSafeAreaInsets();

  // There is no sound to hear: only the colour of the bars moves on.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setPosition((seconds) => seconds + 0.25), 250);
    return () => clearInterval(timer);
  }, [playing]);
  const ended = position >= sound.duration;
  if (playing && ended) setPlaying(false);

  const show = (next: Sound) => {
    setSound(next);
    setRange(middle(next.duration));
    setPosition(next.duration);
    setPlaying(false);
  };
  const edit = (change: typeof cropRecording, done: string) => {
    const next = change(sound, range);
    if (next === sound) return setMessage('That would leave nothing to hear.');
    setEarlier([...earlier, sound]);
    show(next);
    setMessage(`${done} It is ${formatDuration(next.duration)} long now.`);
  };
  const undo = () => {
    const last = earlier.at(-1);
    if (!last) return setMessage('There is nothing to undo.');
    setEarlier(earlier.slice(0, -1));
    show(last);
    setMessage('Undone.');
  };
  const save = () => {
    const { id } = saveRecording({ ...sound, title: newRecordingTitle() });
    router.replace(`/recordings/${id}`);
  };

  return (
    <View className="flex-1 bg-coral-300">
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <ScrollView
          className="mt-3 rounded-ss-[38px] bg-background bg-linear-to-br from-background to-background-end"
          contentContainerClassName="grow"
        >
          <View className="flex-row items-center justify-between px-[31px] pt-6">
            <Text variant="display">Editing</Text>
            <IconButton
              accessibilityLabel="Close"
              icon={CloseIcon}
              iconSize={20}
              onPress={goBack}
              size="xs"
            />
          </View>
          <Text className="px-[31px] pt-1 pb-4" variant="subtitle">
            {`${recording.title}, ${formatDuration(sound.duration)}`}
          </Text>
          <WaveformTrimmer
            duration={sound.duration}
            onCrop={() => edit(cropRecording, 'Kept only that part.')}
            onCut={() => edit(cutRecording, 'Removed that part.')}
            onRangeChange={setRange}
            position={position}
            range={range}
            samples={sound.samples}
          />
          <View className="mt-2 items-center gap-2 px-7">
            <IconButton
              accessibilityLabel={playing ? 'Pause' : 'Play'}
              icon={playing ? PauseIcon : PlayIcon}
              onPress={() => {
                if (ended) setPosition(0);
                setPlaying(!playing);
              }}
            />
            <Text
              accessibilityLiveRegion="polite"
              className="min-h-5 text-center text-muted-foreground"
              variant="small"
            >
              {message}
            </Text>
          </View>
          <View className="min-h-2 grow" />
          <RadialMenu
            className="self-center"
            items={[
              {
                label: 'Delete the recording',
                icon: TrashIcon,
                tone: 'coral',
                onPress: () => {
                  goBack();
                  removeRecording(recording.id);
                },
              },
              {
                label: 'Home',
                icon: HomeIcon,
                tone: 'carrot',
                onPress: () => router.dismissTo('/'),
              },
              { label: 'Save as a new recording', icon: StarIcon, tone: 'sunglow', onPress: save },
              {
                label: 'Send to someone',
                icon: MessageIcon,
                tone: 'meadow',
                onPress: () => setSending(true),
              },
              {
                label: 'Undo',
                icon: UndoIcon,
                tone: 'cobalt',
                onPress: () => {
                  undo();
                  // The menu closes by itself, but you may want to undo more than one step.
                  setMenuOpen(true);
                },
              },
            ]}
            onOpenChange={setMenuOpen}
            open={menuOpen}
          />
          <View style={{ height: insets.bottom + 8 }} />
        </ScrollView>
      </SafeAreaView>
      <SendSheet
        message={{ text: 'Voice message', recordingId: recording.id }}
        onOpenChange={setSending}
        onSent={(name) => setMessage(`Sent to ${name}.`)}
        open={sending}
      />
    </View>
  );
}
