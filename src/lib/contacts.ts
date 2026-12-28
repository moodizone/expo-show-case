import type { Message } from '@/db/types';
import { shortTime } from '@/lib/dates';
import type { Tone } from '@/lib/tones';

export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  emoji: string;
  tone: Tone;
};

/** A contact with the last message of your chat. */
export type Chat = Contact & {
  message?: string;
  kind?: 'voice' | 'attachment';
  time?: string;
  /** How many messages are new. */
  unread: number;
  /** The last message is yours, and they have read it. */
  seen: boolean;
};

export type ContactSort = 'none' | 'first-name' | 'last-name';

export const fullName = ({ firstName, lastName }: Contact) => `${firstName} ${lastName}`.trim();

/** The contacts whose name contains `query`, in the chosen order. "none" keeps the newest first. */
export function selectContacts<Row extends Contact>(
  contacts: Row[],
  query: string,
  sort: ContactSort,
) {
  const search = query.trim().toLowerCase();
  const found = contacts.filter((contact) => fullName(contact).toLowerCase().includes(search));

  if (sort === 'none') return found;
  const key = sort === 'first-name' ? 'firstName' : 'lastName';
  return found.sort((a, b) => a[key].localeCompare(b[key]));
}

/** Every contact with their last message, the newest first. People without messages come last. */
export function toChats(contacts: Contact[], messages: Message[], now = new Date()): Chat[] {
  const newest = (contact: Contact) =>
    messages
      .filter(({ contactId }) => contactId === contact.id)
      .reduce<Message | undefined>(
        (last, message) => (last && last.createdAt > message.createdAt ? last : message),
        undefined,
      );

  return contacts
    .map((contact) => ({ contact, last: newest(contact) }))
    .sort((a, b) => (b.last?.createdAt ?? '').localeCompare(a.last?.createdAt ?? ''))
    .map(({ contact, last }) => ({
      ...contact,
      message: last?.recordingId
        ? 'Sent a voice message'
        : last?.scene
          ? 'Sent an attachment'
          : last?.text,
      kind: last?.recordingId ? 'voice' : last?.scene ? 'attachment' : undefined,
      time: last && shortTime(last.createdAt, now),
      unread: messages.filter(({ contactId, read }) => contactId === contact.id && !read).length,
      seen: last?.fromMe ?? false,
    }));
}

/** Made-up people. The app does not read the phone's own contacts. */
export const CONTACTS: Contact[] = [
  {
    id: '1',
    firstName: 'Alice',
    lastName: 'Smith',
    emoji: '👩🏾',
    tone: 'sunglow',
  },
  {
    id: '2',
    firstName: 'Ben',
    lastName: 'Okafor',
    emoji: '👨🏻',
    tone: 'meadow',
  },
  {
    id: '3',
    firstName: 'Chloe',
    lastName: 'Wu',
    emoji: '👩🏻',
    tone: 'coral',
  },
  {
    id: '4',
    firstName: 'Diego',
    lastName: 'Alvarez',
    emoji: '👴🏽',
    tone: 'sunglow',
  },
  {
    id: '5',
    firstName: 'Sara',
    lastName: 'Ahmadi',
    emoji: '👩🏽',
    tone: 'royal',
  },
  {
    id: '6',
    firstName: 'Emil',
    lastName: 'Novak',
    emoji: '🧔🏻',
    tone: 'meadow',
  },
  {
    id: '7',
    firstName: 'Fatima',
    lastName: 'Haddad',
    emoji: '🧕🏽',
    tone: 'coral',
  },
  {
    id: '8',
    firstName: 'George',
    lastName: 'Baker',
    emoji: '👨🏿',
    tone: 'carrot',
  },
  {
    id: '9',
    firstName: 'Hana',
    lastName: 'Sato',
    emoji: '👧🏻',
    tone: 'cobalt',
  },
  {
    id: '10',
    firstName: 'Ivan',
    lastName: 'Petrov',
    emoji: '👨🏼',
    tone: 'royal',
  },
  {
    id: '11',
    firstName: 'Julia',
    lastName: 'Costa',
    emoji: '👩🏼',
    tone: 'sunglow',
  },
  {
    id: '12',
    firstName: 'Kofi',
    lastName: 'Mensah',
    emoji: '👨🏾',
    tone: 'meadow',
  },
];
