# Releasing

Merging into `main` publishes nothing. The website and the Android app are published separately.

## Rules

| ID     | Rule                                                                              | Why                                                                                                | Checked by |
| ------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------- |
| REL-01 | Publish only from `main`, after its checks have passed.                           | What people install is then always in the history.                                                 | review     |
| REL-02 | Sign every Android version with the same key.                                     | Phones refuse an update with another key. People would have to remove the app and lose their data. | review     |
| REL-03 | Never put the key or its password in the repository, an issue or a log.           | Anyone who has them can publish an update in our name.                                             | review     |
| REL-04 | Install the file on a phone before you publish it, and publish exactly that file. | A build that works in Expo Go can still fail as an app.                                            | review     |

## The website

On GitHub: **Actions → Publish the website → Run workflow**, on `main`. Then open the demo and check it.

## The Android app

1. Raise `version` in `app.json` and `package.json`. In `app.json`, also set `android.versionCode` to a whole number that
   is one higher than last time. Version 2.0.0 had none, which counts as 1.
2. Merge, then on GitHub: **Actions → Build the Android app → Run workflow**, on `main`. It takes several minutes.
3. Open the finished run, download `android-app` and unzip it. Inside is `expo-showcase.apk`. In the log of the step "Sign", check that there is no warning about
   the debug key.
4. Install it on a phone that has the previous version, and check that your data is still there, unless this version
   raised [`VERSION`](data.md#rules). Go through the main screens.
5. On GitHub: **Releases → Draft a new release**, with a new tag such as `v2.1.0`, and attach `expo-showcase.apk` itself, not
   the zip.

Keep the name `expo-showcase.apk`. The README's download link always points to the file with that name in the newest
release.

The build does not need an Expo account or a paid service. It runs on GitHub, so you do not need the Android tools either.

## The signing key

The key is in two GitHub secrets, which nobody can read back:

| Secret                      | Holds                                         |
| --------------------------- | --------------------------------------------- |
| `ANDROID_KEYSTORE`          | The key file (PKCS12), written as base64 text |
| `ANDROID_KEYSTORE_PASSWORD` | Its password                                  |

The maintainer keeps the only other copy. Without the secrets, such as in a fork or in a pull request from one, the build
still works, but signs with the public debug key. That is fine for trying it out, and nothing else.

## A new Expo SDK

1. Wait until the kit supports it, and install the kit's changed components.
2. `bunx expo install expo@^59.0.0`, then `bunx expo install --fix` and `bunx expo-doctor`. Replace 59 with the SDK you are
   moving to.
3. Change the SDK in the README, [CONTRIBUTING.md](../CONTRIBUTING.md) and [Platform notes](platform-notes.md).
4. Run every check, build the Android app, and go through [Platform notes](platform-notes.md): some may be solved.
