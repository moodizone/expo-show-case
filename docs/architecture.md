# Architecture

```text
src/app/            one file for each screen; the path of the file is its address (Expo Router)
   │ uses
   ├── src/components/ui, src/components/charts     from the kit, not edited here
   ├── src/components/                              what several screens of this app share
   ├── src/lib/                                     dates, prices, orders, health: plain functions, easy to test
   └── src/db/                                      everything the app remembers
```

## Rules

| ID     | Rule                                                                                                                                     | Why                                                                                                                      | Checked by                  |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| ARC-01 | Never edit files that come from [the kit](#files-from-the-kit).                                                                          | The next install would undo it, and other users of the kit would not get the fix.                                        | review                      |
| ARC-02 | Every screen opens by its own address and shows something useful there. For an unknown id it uses `NotFound`.                            | Links, the browser's reload button and the tests open screens directly.                                                  | test (unknown ids) · review |
| ARC-03 | Every screen is in the list in `src/app/screens.tsx`.                                                                                    | People who look at the code or the design can find it, and a test opens everything on the list.                          | repo check · test           |
| ARC-04 | Put a calculation in `src/lib/` as a plain function when it can go wrong, or when two screens need it.                                   | It can then be tested without a screen. Some screens still have small sums of their own: move them when you change them. | review                      |
| ARC-05 | Use `ps-`, `me-`, `start-` and `text-start`, never `pl-`, `mr-`, `left-` or `text-left`. Text inputs also need `android:rtl:text-right`. | Sides turn around in right-to-left apps.                                                                                 | repo check                  |
| ARC-06 | When a browser needs other code, put it next to the file as `name.web.ts`, with the same exports.                                        | The screens stay free of platform checks.                                                                                | review                      |
| ARC-07 | Pictures are drawn in code, or are emoji. Nothing comes from the design file.                                                            | The rights to its photos, characters and brand names are not clear. ([0004](decisions/0004-drawn-pictures.md))           | review                      |

## Screens

Most screens use one of three frames, which give them a background and safe areas:

| Frame       | In                              | For                                                        |
| ----------- | ------------------------------- | ---------------------------------------------------------- |
| `TabScreen` | `src/components/tab-screen.tsx` | A main screen, with the tab bar                            |
| `Page`      | `src/components/page.tsx`       | A page on top of another one, with Back, a title, a footer |
| `Screen`    | `src/components/screen.tsx`     | Signing in and signing up                                  |

`Page` and `Screen` also move the content up for the keyboard. In a `TabScreen` with a field low on the screen, add a
`KeyboardAvoidingView` yourself, as `src/app/feed/posts.tsx` does. A few screens with their own shape, such as a chat, use
no frame. Look at a screen near the one you are making, and do as it does.

To add a screen:

1. Keep `bun start` running. It writes the list of addresses that the type-check uses.
2. Make a file in `src/app/`. `feed/new-post.tsx` becomes `/feed/new-post`, and `chat/[id].tsx` becomes `/chat/1`.
3. Add `['Title', '/address'],` to a group in `src/app/screens.tsx`, with a title no other screen has. For an `[id]`
   screen, use an id that exists in the made-up data. Also link to it from where people expect it.
4. Test what people can do there. See [Testing](testing.md).
5. Look at it in light, dark and right to left.

## Navigation

- `src/app/index.tsx` is the only gate. It sends new people to the introduction or to signing in, and shows Home to
  everyone else. Other addresses open without signing in, on purpose: this is a showcase.
- Opening a page uses `push`, so that Back returns to where you were.
- Tabs use `dismissTo`, so that going back and forth does not pile up screens. Only Cart uses `push`, because Back is the
  way out of it.
- Finishing something, such as signing in or placing an order, uses `dismissTo`, so that Back does not return to it.
- Switching between pages of the same kind, such as the statistics, uses `replace`.
- `goBack` in `src/components/screen.tsx` goes to Home if there is nothing to go back to.

## Forms

React Hook Form with Zod. `FormField` connects the kit's `Field` to a form. Signing up has one schema for each screen,
in `src/lib/auth-schemas.ts`: with one schema for everything, an error on a later screen would hide the errors on this
one. What the sign-up screens collect is in `sign-up-draft.tsx`, without the password.

## Theme and direction

The colours are in `src/lib/marvie-theme.css`, from the kit. The theme and the direction are chosen in Settings.
`src/lib/direction.ts` changes the direction on phones, where the app has to restart, and `direction.web.ts` in
browsers.

## Files from the kit

These are installed, not written here: `src/components/ui/`, `src/components/charts/`, and the files in `src/lib/` that
`biome.json` leaves out of the lint. To change one, change it in
[the kit](https://github.com/moodizone/marvie-ui-kit), publish the kit's website, and install it again:

```sh
bunx shadcn@4.24.1 add @marvie/field --overwrite
```

If the command adds a new file to `src/lib/`, add it to the list in `biome.json` too.

In your own fork this rule is up to you: they are your files. See [Forking](forking.md).
