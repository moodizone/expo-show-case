# Docs

[`AGENTS.md`](../AGENTS.md) is the entry point. The main [README](../README.md) says what the app is and how to run it.

| Page                                | Covers                                                           |
| ----------------------------------- | ---------------------------------------------------------------- |
| [Architecture](architecture.md)     | Folders, screens, navigation, forms, files from the kit          |
| [Data](data.md)                     | What is saved, how to change it, and what stands in for a server |
| [Testing](testing.md)               | What to test where, and looking at the result                    |
| [Platform notes](platform-notes.md) | Surprises in Android, Expo Go and browsers                       |
| [Releasing](releasing.md)           | The website, the Android app and its signing key, a new Expo SDK |
| [Roadmap](roadmap.md)               | Known gaps, direction, and what is not planned                   |
| [Forking](forking.md)               | Making it your own app, including a real server                  |
| [Decisions](decisions/README.md)    | Why it is built this way                                         |

## How the rules work

Some pages start with a table: **ID · Rule · Why · Checked by**. Use the ID in reviews ("breaks DATA-03"). An ID is
never used again for another rule. The kit has rules of its own with some of the same IDs, so say which repository you
mean when it is not clear.

"Checked by" says what catches a mistake:

- `tsc`: `bun run typecheck`
- `repo check`: [`scripts/check-repo.mjs`](../scripts/check-repo.mjs), part of `bun run test`
- `test`: the app's tests
- `review`: only a person. If you can turn one of these into a check, please do.

## Keeping the docs true

- Fix a doc in the pull request that makes it wrong.
- Say each thing once, and link to it.
- Leave out counts and lists that go out of date.

The repository check fails when a link or heading does not exist, when a page cannot be reached from `AGENTS.md`, or
when a rule names a check that does not exist.
