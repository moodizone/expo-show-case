import type { Recording } from '@/db/types';

type Sound = Pick<Recording, 'samples' | 'duration'>;
/** Seconds. */
type Part = { start: number; end: number };

/** Shorter than this, there would be nothing left to edit. */
const SHORTEST = 1;

function positions({ duration, samples }: Sound, { end, start }: Part) {
  const at = (seconds: number) => Math.round((seconds / duration) * samples.length);
  return [at(start), at(end)] as const;
}

/** Keeps only the chosen part. */
export function cropRecording(sound: Sound, part: Part): Sound {
  const duration = part.end - part.start;
  if (duration < SHORTEST) return sound;
  return { duration, samples: sound.samples.slice(...positions(sound, part)) };
}

/** Removes the chosen part. */
export function cutRecording(sound: Sound, part: Part): Sound {
  const duration = sound.duration - (part.end - part.start);
  if (duration < SHORTEST) return sound;
  const [from, to] = positions(sound, part);
  return { duration, samples: [...sound.samples.slice(0, from), ...sound.samples.slice(to)] };
}
