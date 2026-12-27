# Expo showcase

An Expo app that builds the screens of the Marvie design with
[`marvie-ui-kit`](https://github.com/moodizone/marvie-ui-kit), a set of React Native components that are
copied into the app as source code, like shadcn/ui.

> **Status: being rebuilt.** Onboarding, sign-in and sign-up, the side menu, contacts, settings, the
> feed and the store are done. The audio and statistics screens of the 2025 version are in this repository's
> history and will come back. Tested on Android; not yet on iOS.

## Screens

| Area       | Screens                                                            |
| ---------- | ------------------------------------------------------------------ |
| Onboarding | Three slides                                                       |
| Auth       | Sign in, name, password, phone, SMS, code, Face ID, Face ID prompt |
| Feed       | Feed, map, posts, gallery, full-screen cards, courses              |
| Store      | Home, gallery with filters and likes, cart                         |
| Other      | Side menu, contacts, settings                                      |

There is no server. The SMS always brings the code 0349, the face scan always succeeds, any username
and password sign you in, and everything is forgotten when the app closes. The contacts are made up: the
app does not read the ones on your phone. The products, posts and places are made up too, courses play
without sound, and the checkout button does not lead anywhere yet.

## Run it

Use Node 24 (`nvm use`), [Bun](https://bun.sh) and Expo Go for SDK 58.

```sh
bun install
bun start
bun run typecheck && bun run lint && bun run test
```

## How it is built

- [Expo](https://expo.dev) SDK 58 and Expo Router: files in `src/app` are routes.
- [Uniwind](https://uniwind.dev) with Tailwind 4 for styling, light and dark.
- React Hook Form with Zod. Each sign-up screen checks its own fields.

`src/components/ui` and part of `src/lib` come from the kit. Do not edit them here: change the kit,
then reinstall. Until the kit is published, that needs `bun run registry:serve` in the kit's folder.

```sh
bunx shadcn@4.24.1 add @marvie/field --overwrite
```

## Credits

Code: MIT. Design adapted from
[Marvie iOS UI Kit](https://www.figma.com/community/file/827876058453173134) by Toma Li,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). All pictures and icons were
drawn for this app; the design's own photos, characters and brand names are not used.
