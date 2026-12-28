# 0002 Data is one saved row for each table, without a server

Date: 2026-12-27 · Status: accepted

## Context

The screens have to work together: an order appears in the calendar, and a chat remembers what you wrote. It also has to
run on phones and on GitHub Pages, where SQLite does not work.

## Options

1. **A real server:** realistic, but somebody has to run and pay for it, and the app dies with it.
2. **SQLite with proper tables and queries:** good for much data, but needs another solution in browsers.
3. **One row of JSON for each table**, kept in memory: in SQLite on phones, and in the browser's storage on the web.

## Decision

Option 3. There is little data, and the same code works everywhere except for one small file.

## Consequences

- Reading is instant, so no screen needs a loading state.
- Every change writes a whole table. With thousands of rows that becomes slow, and option 2 is the way to go.
- DATA-01 to DATA-04.
