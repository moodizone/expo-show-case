export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  emoji: string;
  tone: 'coral' | 'carrot' | 'sunglow' | 'meadow' | 'cobalt' | 'royal';
  message: string;
  kind?: 'voice' | 'attachment';
  time: string;
  /** How many messages are new, or true for one that needs no count. */
  unread?: number | boolean;
  seen?: boolean;
};

export type ContactSort = 'none' | 'first-name' | 'last-name';

export const fullName = ({ firstName, lastName }: Contact) => `${firstName} ${lastName}`.trim();

/** The contacts whose name contains `query`, in the chosen order. "none" keeps the newest first. */
export function selectContacts(contacts: Contact[], query: string, sort: ContactSort) {
  const search = query.trim().toLowerCase();
  const found = contacts.filter((contact) => fullName(contact).toLowerCase().includes(search));

  if (sort === 'none') return found;
  const key = sort === 'first-name' ? 'firstName' : 'lastName';
  return found.sort((a, b) => a[key].localeCompare(b[key]));
}

/** Made-up people. The app does not read the phone's own contacts. */
export const CONTACTS: Contact[] = [
  {
    id: '1',
    firstName: 'Alice',
    lastName: 'Smith',
    emoji: '👩🏾',
    tone: 'sunglow',
    message: 'Great. I will have a look',
    time: '4:20 PM',
    unread: 3,
  },
  {
    id: '2',
    firstName: 'Ben',
    lastName: 'Okafor',
    emoji: '👨🏻',
    tone: 'meadow',
    message: 'See you at the station',
    time: '4:05 PM',
    seen: true,
  },
  {
    id: '3',
    firstName: 'Chloe',
    lastName: 'Wu',
    emoji: '👩🏻',
    tone: 'coral',
    message: 'Sent a voice message',
    kind: 'voice',
    time: '3:48 PM',
  },
  {
    id: '4',
    firstName: 'Diego',
    lastName: 'Alvarez',
    emoji: '👴🏽',
    tone: 'sunglow',
    message: 'Sent an attachment',
    kind: 'attachment',
    time: '2:30 PM',
    unread: true,
  },
  {
    id: '5',
    firstName: 'Sara',
    lastName: 'Ahmadi',
    emoji: '👩🏽',
    tone: 'royal',
    message: 'Dinner on Friday?',
    time: '1:15 PM',
    unread: 1,
  },
  {
    id: '6',
    firstName: 'Emil',
    lastName: 'Novak',
    emoji: '🧔🏻',
    tone: 'meadow',
    message: 'Thanks, that worked',
    time: '11:02 AM',
    seen: true,
  },
  {
    id: '7',
    firstName: 'Fatima',
    lastName: 'Haddad',
    emoji: '🧕🏽',
    tone: 'coral',
    message: 'Sent a voice message',
    kind: 'voice',
    time: '9:40 AM',
  },
  {
    id: '8',
    firstName: 'George',
    lastName: 'Baker',
    emoji: '👨🏿',
    tone: 'carrot',
    message: 'The keys are with the neighbours',
    time: 'Yesterday',
    unread: 12,
  },
  {
    id: '9',
    firstName: 'Hana',
    lastName: 'Sato',
    emoji: '👧🏻',
    tone: 'cobalt',
    message: 'Sent an attachment',
    kind: 'attachment',
    time: 'Yesterday',
  },
  {
    id: '10',
    firstName: 'Ivan',
    lastName: 'Petrov',
    emoji: '👨🏼',
    tone: 'royal',
    message: 'Good luck with the interview!',
    time: 'Monday',
    seen: true,
  },
  {
    id: '11',
    firstName: 'Julia',
    lastName: 'Costa',
    emoji: '👩🏼',
    tone: 'sunglow',
    message: 'I found your umbrella',
    time: 'Monday',
  },
  {
    id: '12',
    firstName: 'Kofi',
    lastName: 'Mensah',
    emoji: '👨🏾',
    tone: 'meadow',
    message: 'Same time next week',
    time: 'Sunday',
    seen: true,
  },
];
