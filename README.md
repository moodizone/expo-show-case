# Expo showcase

An Expo app that builds the screens of the Marvie design with
[`marvie-ui-kit`](https://github.com/moodizone/marvie-ui-kit), a set of React Native components that are
copied into the app as source code, like shadcn/ui.

The design is by **[Toma Li](https://www.figma.com/@TomaLi)**, who shares the [Marvie iOS UI Kit](https://www.figma.com/community/file/827876058453173134)
for free on Figma. This app turns that design into code.

**[Try the app in your browser](https://moodizone.github.io/expo-show-case/)** or
**[download it for Android](https://github.com/moodizone/expo-show-case/releases/latest/download/expo-showcase.apk)**
(53 MB). Android warns about apps from outside the Play Store, and asks you to allow it once.

![Six screens of the app](docs/screens.png)

> **Status: tested on an Android phone**, in dark and light, and right to left. Not tested: iOS and a
> screen reader.

## A walk through the app

1. The first start shows three slides, then signing in. Any username and password work.
2. **Home** shows today's exercise and food, what is next in the calendar, and a way to every part.
3. **Store**: pick a product and a size, go to the cart, check out, and follow the order. Its delivery day
   appears in the calendar, and news about it in the notifications.
4. **Contacts**: open a chat and write something. An answer comes after a moment. Voice messages open in
   the audio editor, where you can crop, cut, undo, save, and send the result to someone else.
5. **Statistics**: add exercise or a meal, and see the charts change.
6. **Settings**: dark theme, right-to-left, a list of all screens, and a button to start over.

| Area       | Screens                                                                       |
| ---------- | ----------------------------------------------------------------------------- |
| Start      | Onboarding, sign in, sign up in seven steps, home, side menu                  |
| Feed       | Feed, map with bookings, posts, new post, gallery, full-screen cards, courses |
| Store      | Home, products with filters and likes, cart, checkout, orders, order          |
| Statistics | Overview, activity, steps, food, balance, nutrition, habits                   |
| Tools      | Calendar, recordings, audio editor, reading list, article                     |
| People     | Contacts, chat, invitations, notifications                                    |
| Account    | Profile, settings, addresses, payment, bookmarks, rating                      |

## What is real and what is not

There is no server. Everything is kept on the device: in SQLite on phones, and in the browser's storage on
the web. The app starts with made-up data around today's date, and what you change is still there the next
time.

- Passwords are never saved. The SMS always brings the code 0349, and the face scan always succeeds.
- No money moves, and the app never asks for a card number. The card shown is made up.
- The contacts are made up, and so are their answers. The app does not read the ones on your phone.
- There is no sound: courses and recordings play silently.

## Run it

Use Node 24 (`nvm use`), [Bun](https://bun.sh) and Expo Go for SDK 58.

```sh
bun install
bun start
bun run start:rtl        # right to left in Expo Go, where the switch in Settings cannot do it
bun run typecheck && bun run lint && bun run test
bun run site:build       # the app as a website, in dist/
```

## How it is built

- [Expo](https://expo.dev) SDK 58 and Expo Router: files in `src/app` are routes.
- [Uniwind](https://uniwind.dev) with Tailwind 4 for styling, light and dark.
- `src/db` is a small store with one saved row for each table. Screens read it with `useTable`, and all
  changes that touch more than one table are in `src/db/actions.ts`.
- React Hook Form with Zod. Each sign-up screen checks its own fields.

`src/components/ui`, `src/components/charts` and part of `src/lib` come from the kit. They are not edited here: a
change is made in the kit, and installed again. [Architecture](docs/architecture.md) explains the rest.

## Change it, or make it yours

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to send a change. To start your own app from this one, with your own
name, signing key and server, read [Forking](docs/forking.md). Everything else, such as why things are the way they are
and what is planned, is in [docs](docs/README.md).

## Credits

Code: [MIT](LICENSE). Design adapted from
[Marvie iOS UI Kit](https://www.figma.com/community/file/827876058453173134) by [Toma Li](https://www.figma.com/@TomaLi),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). All pictures and icons were
drawn for this app; the design's own photos, characters and brand names are not used.
