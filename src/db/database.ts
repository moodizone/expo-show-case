import { useSyncExternalStore } from 'react';

import { createSeed } from './seed';
import { storage } from './storage';
import type { Tables } from './types';

/** Raise this when the shape of a table changes. The app then starts again with new mock data. */
const VERSION = '1';

const keyOf = (table: string) => `showcase:${table}`;

let tables: Tables | null = null;
const listeners = new Set<() => void>();

/** What was saved, or new mock data if there is nothing, or nothing usable. */
function load(): Tables {
  const seed = createSeed();
  if (storage.get(keyOf('version')) !== VERSION) return save(seed);

  try {
    const names = Object.keys(seed) as (keyof Tables)[];
    const entries = names.map((name) => {
      const saved = storage.get(keyOf(name));
      return [name, saved === null ? seed[name] : JSON.parse(saved)];
    });
    return Object.fromEntries(entries) as Tables;
  } catch {
    return save(seed);
  }
}

function save(all: Tables) {
  for (const [name, table] of Object.entries(all)) storage.set(keyOf(name), JSON.stringify(table));
  storage.set(keyOf('version'), VERSION);
  return all;
}

function getTables() {
  tables ??= load();
  return tables;
}

const notify = () => {
  for (const listener of listeners) listener();
};

export function readTable<Name extends keyof Tables>(name: Name): Tables[Name] {
  return getTables()[name];
}

/** Changes one table, saves it, and updates every component that uses it. */
export function updateTable<Name extends keyof Tables>(
  name: Name,
  change: (current: Tables[Name]) => Tables[Name],
) {
  const next = change(readTable(name));
  if (next === readTable(name)) return;
  tables = { ...getTables(), [name]: next };
  storage.set(keyOf(name), JSON.stringify(next));
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** One table. The component renders again only when that table changes. */
export function useTable<Name extends keyof Tables>(name: Name): Tables[Name] {
  const read = () => readTable(name);
  return useSyncExternalStore(subscribe, read, read);
}

/** Back to the mock data. Keeps you signed in, and keeps your settings, unless `everything` is true. */
export function resetDatabase({ everything = false } = {}) {
  const { accounts, settings, user } = getTables();
  const seed = createSeed();
  tables = save(everything ? seed : { ...seed, accounts, settings, user });
  notify();
}

/** Forgets what is in memory, so that the next read comes from the disk. For tests. */
export function reopenDatabase() {
  tables = null;
}

let lastId = 0;
/** An id for a new row. */
export function newId() {
  lastId += 1;
  return `${Date.now().toString(36)}-${lastId}`;
}
