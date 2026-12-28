# 0003 The Android app is built on GitHub, without a store or an Expo account

Date: 2026-12-28 · Status: accepted

## Context

People who read about the app should be able to install it.

## Options

1. **The Play Store:** the easiest for users, but it needs a paid account, reviews and upkeep.
2. **Expo's build service (EAS):** simple, but only works for whoever owns the Expo account.
3. **GitHub Actions**, with the file attached to a release.

## Decision

Option 3. It is free for public repositories, everyone can see how the file was made, and a fork can do the same.

## Consequences

- Android warns people about an app from outside the Play Store.
- Updates do not arrive by themselves.
- The maintainer looks after the signing key: REL-02 and REL-03.
- `eas.json` is still there for those who prefer Expo's service.
