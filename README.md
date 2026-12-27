# Expo showcase

An Expo app that builds the screens of the Marvie design with
[`marvie-ui-kit`](https://github.com/moodizone/marvie-ui-kit), a set of React Native components that are
copied into the app as source code, like shadcn/ui.

> **Status: being rebuilt.** Onboarding and the 8 sign-in and sign-up screens are done. The contacts,
> audio and statistics screens of the 2025 version are in this repository's history and will come back.
> Tested on Android; not yet on iOS.

## Screens

| Area       | Screens                                                            |
| ---------- | ------------------------------------------------------------------ |
| Onboarding | Three slides                                                       |
| Auth       | Sign in, name, password, phone, SMS, code, Face ID, Face ID prompt |

There is no server. The SMS always brings the code 0349, the face scan always succeeds, any username
and password sign you in, and everything is forgotten when the app closes.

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
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The onboarding pictures and the Face ID
icons were drawn for this app.
