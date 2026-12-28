# Platform notes

Things that surprised us while building the app, with Expo SDK 58. If one is no longer true, remove it. The kit has
[its own list](https://github.com/moodizone/marvie-ui-kit/blob/main/docs/platform-notes.md), about components.

## Android

- **The keyboard** covers a field low on the screen unless the content is in a `KeyboardAvoidingView` with
  `behavior="padding"`. `Page` and `Screen` take care of it, and [`TabScreen` does not](architecture.md#screens).
- **Space at the bottom:** the safe area can grow by the height of the keyboard. Footers on screens with a field use `useBottomSpace` from
  `src/lib/keyboard.ts`, so that they do not leave a gap.
- **The tab bar** would move up on top of the keyboard, so `TabScreen` hides it while you type.

## Expo Go

- It takes the direction from the app config each time it loads, and ignores the switch in Settings. That is why
  `bun run start:rtl` exists.
- It can hang when you switch from one project to another, and can ignore the first link after it was closed. Close it
  completely and open the link again.
- It keeps screens that are still open in memory, and gets slow with very many of them.

## Browsers

- SQLite works there only with special headers that GitHub Pages cannot send, so `storage.web.ts` uses the browser's own
  storage.
- `I18nManager.isRTL` is always false. Use `isRightToLeft` from `src/lib/direction.ts`.
- The site is one page. `404.html` is a copy of it, so that GitHub Pages also opens an address such as `/store/cart`.

## Tools

- After installing kit files, a running `bun start` can keep showing old styles. Stop it and start it again.
- `expo prebuild` makes the `android` folder. It is not in git: change `app.json` instead, and it is made again on every
  build.
