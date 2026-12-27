import { type Contact, selectContacts } from '@/lib/contacts';

const person = (firstName: string, lastName: string): Contact => ({
  id: firstName,
  firstName,
  lastName,
  emoji: '',
  tone: 'coral',
  message: '',
  time: '',
});

const people = [person('Sara', 'Ahmadi'), person('Ben', 'Wu'), person('Émile', 'Novak')];
const names = (query: string, sort: Parameters<typeof selectContacts>[2]) =>
  selectContacts(people, query, sort).map((contact) => contact.firstName);

test('finds part of a full name, whatever the capitals or spaces around it', () => {
  expect(names(' SARA ah', 'none')).toEqual(['Sara']);
  expect(names('a', 'none')).toEqual(['Sara', 'Émile']);
  expect(names('nobody', 'none')).toEqual([]);
});

test('sorts by first or last name from A to Z, and keeps the search', () => {
  expect(names('', 'first-name')).toEqual(['Ben', 'Émile', 'Sara']);
  expect(names('', 'last-name')).toEqual(['Sara', 'Émile', 'Ben']);
  expect(names('a', 'first-name')).toEqual(['Émile', 'Sara']);
});

test('sorting does not change the original order', () => {
  names('', 'first-name');
  expect(names('', 'none')).toEqual(['Sara', 'Ben', 'Émile']);
});
