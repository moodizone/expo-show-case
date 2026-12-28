# Contributing

Bug reports and fixes are welcome. This app shows what the kit can do, so for a new screen or feature, open an issue
first. A new or better _component_ belongs in [marvie-ui-kit](https://github.com/moodizone/marvie-ui-kit).

To build your own app from this one, you do not need to ask anyone: see [Forking](docs/forking.md).

## Set up

You need Node 24 (`nvm use`) and [Bun](https://bun.sh). Then:

```sh
bun install
bun start
```

Scan the code with Expo Go for SDK 58 on a phone, or press `w` for a browser. The other commands are in
[AGENTS.md](AGENTS.md#commands).

## From an idea to a release

1. **Branch** from `main` with a short name, such as `fix-chat-keyboard`. Without write access, fork first.
2. **Read the page for what you change**, in the [table in AGENTS.md](AGENTS.md#before-you-change-it-read-this).
3. **Commit** small steps. The message says what the commit does, starting with a lowercase verb:
   `add a sleep chart`, `fix the empty cart`.
4. **Check** your work against [Done means](AGENTS.md#done-means).
5. **Open a pull request** into `main` and fill in the template. GitHub runs the type-check, lint and tests. It also builds the Android app if its
   settings, icons or packages changed. For a change in `src/`, a maintainer can start that build by hand.
6. **Merge** once the checks pass and a maintainer agrees.
7. **Release**: merging publishes nothing. A maintainer does that, see [Releasing](docs/releasing.md).

## Who decides

The same people, in the same way, as for the kit:
[Governance](https://github.com/moodizone/marvie-ui-kit/blob/main/GOVERNANCE.md).

## Using a coding agent

Agents read `AGENTS.md`, so there is nothing to set up. You are the author of what they write: read it, run it, and
look at the result yourself.

## Changing a rule

The rules are not fixed. Change the row in the doc and, if there is one, its check in `scripts/check-repo.mjs` in the
same pull request, and say why.

## Security

The app has no server and sends nothing. If you find a security problem anyway, do not put the details in a public
issue. Open one that only asks for a private contact.

## Licence

What you contribute is published under the [MIT licence](LICENSE). Only add code, pictures and icons that you made or
that may be used this way.
