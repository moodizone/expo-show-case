# Roadmap

Where the app is going, for people who want to help. Nothing here has a date.

## Known gaps

Good places to start:

- **Headings for screen readers** are missing on Contacts, Settings, Posts, both galleries and the calendar, because the
  design shows no title there. Add one, if needed only for screen readers. A `Text` with the variant `display` or `title` is
  a heading by itself.
- **A screen reader.** Names and roles are tested, but nobody has listened to the app with TalkBack or VoiceOver yet.
- **iOS.** Never tested. A build for the simulator on GitHub's Mac machines would be a good first step.
- **Weak contrast.** White text on yellow and orange comes from the design. The fix belongs in
  [the kit](https://github.com/moodizone/marvie-ui-kit/blob/main/docs/roadmap.md).
- **Right to left in a browser:** Latin text in the profile form starts at the very edge of the screen.
- **Automatic taps on a phone**, for example with Maestro, through the main stories. The tests only do this without a
  screen.

## Direction

- **A showcase, not a product.** It shows what the kit can do and how to build an app with it. Code that is easy to read
  is worth more than another feature.
- **The kit first.** When a screen needs something general, it goes in the kit, and comes back from there.
- **Always runnable.** `bun install` and `bun start` are enough, without an account, a key or a server.

## Not planned

- A server, real accounts or real payments. [Forking](forking.md#add-a-real-server) says where they would go.
- Real audio, camera, maps or push notifications. They need permissions and would hide what the app is about.
- The Play Store or App Store. Anyone may publish a fork there under their own name.
- Translations. The app shows a right-to-left layout with English text.

[TODO.md](../TODO.md) is a list of ideas from 2025, from before the app was rebuilt. Much of it is done or no longer fits,
and this page counts when they differ.
