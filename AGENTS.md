# AGENTS.md

The entry point for anyone who changes this repository, people and coding agents alike. It has the commands,
the rules that matter most, and the page to read for each kind of change. `CLAUDE.md` only imports this file.

Expo showcase is a finished-looking app, for Android, iOS and the web, that builds every screen of the Marvie
design with [`marvie-ui-kit`](https://github.com/moodizone/marvie-ui-kit). It has no server: all data is made up
and stays on the device.

## Commands

```sh
nvm use                  # Node 24
bun install
bun start                # Expo Go, or press w for a browser
bun run start:rtl        # the same, right to left
bun run typecheck
bun run lint             # `bun run format` also fixes what it can
bun run test             # the app's tests and the repository check
bun run check:repo       # only the repository check: docs, class names, the list of screens
bun run site:build       # the app as a website, in dist/
```

## Before you change it, read this

| When you change…                                           | Read                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------ |
| A screen, or adding one                                    | [Architecture](docs/architecture.md) (ARC)                   |
| What the app remembers: `src/db/`                          | [Data](docs/data.md) (DATA)                                  |
| Anything in `src/components/ui` or `src/components/charts` | Not here: [the kit](docs/architecture.md#files-from-the-kit) |
| A test                                                     | [Testing](docs/testing.md) (TEST)                            |
| Keyboard, right to left, links, Expo Go                    | [Platform notes](docs/platform-notes.md)                     |
| The website, the Android app, a new Expo SDK               | [Releasing](docs/releasing.md) (REL)                         |
| A library or a pattern                                     | [Decisions](docs/decisions/README.md)                        |
| What to work on next                                       | [Roadmap](docs/roadmap.md)                                   |

All pages are listed in [docs/README.md](docs/README.md). How a change gets merged, and who decides, is in
[CONTRIBUTING.md](CONTRIBUTING.md).

## The rules that matter most

1. Never edit files that come from the kit. Change the kit, publish it, and install them again. ([ARC-01](docs/architecture.md))
2. A new screen opens by its own address and is in the list of screens. ([ARC-02, ARC-03](docs/architecture.md))
3. Read saved data with `useTable`. Changes to more than one table go in `src/db/actions.ts`. ([DATA-01, DATA-02](docs/data.md))
4. Raise `VERSION` in `src/db/database.ts` when the shape of a table changes. ([DATA-03](docs/data.md))
5. The app sends nothing, never keeps a password and never asks for a card number. ([DATA-05, DATA-06](docs/data.md))
6. Use `ps-`, `me-`, `start-` and `text-start`, never a left or right side. ([ARC-05](docs/architecture.md))
7. No artwork, photos, characters or brand names from the design. ([ARC-07](docs/architecture.md))

## Done means

- `bun run typecheck`, `bun run lint` and `bun run test` pass.
- A visual change was looked at in light, dark and right to left, and the pull request says where: Android, iOS
  or a browser.
- A doc that the change made wrong is fixed in the same pull request.

Never write that a check passed if you did not run it. Say which one you skipped, and why.
