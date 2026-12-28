# Testing

The tests use the app as a person would: they open an address, press what a screen reader would find, and look at what
appears. They do not see how it looks, because jest has no styles and no layout. So every visual change also needs a
person who looks at it.

## Rules

| ID      | Rule                                                                                                 | Why                                                    | Checked by |
| ------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------- |
| TEST-01 | Every fixed bug gets a test that fails without the fix, if a test can see it.                        | Otherwise it comes back.                               | review     |
| TEST-02 | Find things by role and name: `getByRole('button', { name: 'Save' })`.                               | The test then also proves that the control has a name. | review     |
| TEST-03 | Set the clock in tests that show dates.                                                              | Otherwise they fail tomorrow.                          | review     |
| TEST-04 | Look at a visual change in light, dark and right to left, and say in the pull request where you did. | Android, iOS and browsers do not behave the same.      | review     |

## Where things are

| File in `src/__tests__/` | Tests                                                                       |
| ------------------------ | --------------------------------------------------------------------------- |
| `journey.test.tsx`       | Whole stories: from the cart to a delivered order, a chat, a calendar event |
| Other `.test.tsx` files  | Single screens                                                              |
| `.test.ts` files         | Plain functions and the data, without a screen                              |

`jest.setup.ts` gives every test a new database in memory, with the made-up data. To run one file: `bunx jest journey`.

The first run is slow, because jest has to prepare React Native. That is why the time limit is 30 seconds.

## On a phone

`bun start`, then scan the code with Expo Go for the SDK in `package.json`. For right to left, use `bun run start:rtl`:
the switch in Settings only works in an installed app and in browsers.

For the real thing, build the app on GitHub and install it. See [Releasing](releasing.md#the-android-app). Expo Go is not
the same: right to left, starting and restarting are different there.

## What has been tested

Version 2.0.0, as an installed app on a Galaxy A54 with Android 16: signing in, more than fifteen screens in dark, some in
light and right to left, saved data after a full restart, and the switches for theme and direction. The other stories were
tested in Expo Go and in Chrome. Not tested: iOS, a screen reader, and updating an app that is already installed.
