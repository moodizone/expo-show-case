# Forking

You may copy, change, rename and publish this app, also as a start for something commercial.

## What has to stay

- **The code** is [MIT](../LICENSE): keep the licence text with its copyright line. Add your own line below it.
- **The design** is by Toma Li under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): keep the credit, the link
  and a note that you changed it, for example in your README or on an About page.

## Make it yours

| Where                                        | What                                                                                                                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app.json`                                   | `name`, `slug`, `scheme`, `android.package` (a name of your own, such as `com.you.app`), and the background colours of the icon and the start picture |
| `app.json`, for an iPhone                    | Add `ios.bundleIdentifier`. Building for iOS needs a Mac, or a service such as Expo's EAS                                                             |
| `app.json`, `extra.eas`                      | Remove it. It belongs to the original's Expo account                                                                                                  |
| `package.json`                               | `name`, and the folder in `site:build`: the name of your repository                                                                                   |
| `assets/images/`                             | The icons and the start picture                                                                                                                       |
| `README.md`                                  | The addresses, and who maintains it                                                                                                                   |
| `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/` | Who decides, and where to report problems                                                                                                             |
| `.github/workflows/android.yml`              | The name of the file, `expo-showcase.apk`, if you want another one. It is also in the README's link                                                   |
| `src/lib/marvie-theme.css`                   | The colours                                                                                                                                           |

The kit's files are yours now as well, and you may edit them here. Two things to know then: take them off the list in
`biome.json`, so that they are checked too, and be careful with `--overwrite`. It also replaces the files that a component
depends on, so commit first and look at the difference afterwards.

On GitHub, turn on Actions and Issues, which are off in a new fork, and **Settings → Pages → Source: GitHub Actions** for the website.

## Your own signing key

You cannot use the original key, and you do not need it. Make one with `keytool`, which comes with Java, and answer its
questions. The last two lines need the [GitHub command](https://cli.github.com), signed in. Put your own repository there:

```sh
keytool -genkeypair -storetype PKCS12 -keystore release.p12 -alias release -keyalg RSA -keysize 4096 -validity 10000
base64 < release.p12 | gh secret set ANDROID_KEYSTORE --repo you/your-app
gh secret set ANDROID_KEYSTORE_PASSWORD --repo you/your-app
```

Keep `release.p12` and its password somewhere safe outside the repository. Without them you can never update your app.

## Add a real server

Most screens only use `useTable` and the functions in `src/db/actions.ts`, so much of the work is behind those. To find the
rest, search for `updateTable(` in the screens, and for the fixed lists `PRODUCTS`, `CONTACTS` and `FOODS`.

1. **Signing in:** replace `src/lib/mock-auth.ts`, and give it the username and password from the forms, which now throw the
   password away. Then change `signInAs` and `signUp` in `actions.ts`. Keep the token in `expo-secure-store`, not in `src/db`.
2. **Data:** let the functions in `actions.ts` call your server, and `useTable` read from its answers. A library such as
   TanStack Query then replaces much of `database.ts`. Screens need to show loading and errors, which they never have to
   do now.
3. **The gate:** `src/app/index.tsx` only guards Home. Protect every screen that shows private data.
4. **Old data:** convert saved rows when a table changes. Now the app just starts again with made-up data.
5. **Promises:** the README, `AGENTS.md`, `CONTRIBUTING.md` and the rules DATA-05 and DATA-06 say that the app sends nothing.
   Change those too.
