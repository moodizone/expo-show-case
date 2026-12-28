# Data

The app has no server. Everything it remembers is in `src/db/`: in SQLite on phones, and in the browser's storage on the
web. It starts with made-up data around today's date.

## Rules

| ID      | Rule                                                                                                                                                                                     | Why                                                                                                                                         | Checked by                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| DATA-01 | Read with `useTable('orders')` in a component, and with `readTable` elsewhere. Only `src/db/database.ts` uses `storage`.                                                                 | Every screen shows the same data, and follows changes by itself.                                                                            | repo check (storage) · review |
| DATA-02 | A change to more than one table is a function in `src/db/actions.ts`. A screen may call `updateTable` for a small change to one. The only exception is `resetDatabase` in `database.ts`. | Placing an order also empties the cart, adds the delivery to the calendar and sends a notification. That belongs in one place.              | review                        |
| DATA-03 | Raise `VERSION` in `src/db/database.ts` when an existing table changes its shape, and only then.                                                                                         | People would otherwise open the app with old rows that the code cannot read. But raising it erases everything they did, and signs them out. | review                        |
| DATA-04 | Never change a row in place. Return new arrays and objects.                                                                                                                              | A screen only draws again when it gets a new one.                                                                                           | review                        |
| DATA-05 | The app sends nothing: no requests, analytics or accounts.                                                                                                                               | The README promises it, and there is no server to keep it safe.                                                                             | review                        |
| DATA-06 | Never save or send a password, and never ask for a card number. The sign-in forms accept any password and forget it.                                                                     | People may type real ones.                                                                                                                  | review                        |
| DATA-07 | Money is in whole cents, and a day is text like `2026-04-20` (`DayKey`).                                                                                                                 | Cents add up exactly, and days have no time zone problems.                                                                                  | review                        |

## How it works

`src/db/types.ts` lists every table. Each one is saved as a single row of JSON, and read once when the app starts.
`updateTable` changes the copy in memory, saves that one table, and tells the components that use it. That is simple and
quick for the small amounts of data here. It would not fit thousands of rows: see
[0002](decisions/0002-one-row-per-table.md).

To add a table: add it to `Tables` in `types.ts` and give it a start value in `seed.ts`. Leave `VERSION` alone: a table that
was never saved gets its start value. Raising `VERSION` puts everyone back at the made-up data, which is acceptable for a
showcase. An app with real data has to convert the old rows instead.

Dates in `seed.ts` are counted from the day the data is made, so a first start or a reset looks recent. After that, days on
which nobody used the app stay empty.

Android may include the saved data in the backup of the phone's owner, as it does for most apps. Set `android.allowBackup`
to `false` in `app.json` if your app should not allow that.

## What stands in for a server

| In a real app               | Here                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------- |
| Signing in, SMS, face scan  | `src/lib/mock-auth.ts`: any name works, the code is always the same, the scan succeeds |
| Other people in a chat      | `answerLater` in `src/db/actions.ts`                                                   |
| A shop that packs and sends | `advanceOrder` in `src/db/actions.ts`, behind the button "Show the next step"          |
| Products                    | `PRODUCTS` in `src/lib/store.ts`                                                       |
| Contacts                    | `CONTACTS` in `src/lib/contacts.ts`. The app does not read those on the phone          |

[Forking](forking.md#add-a-real-server) says how to replace them.
