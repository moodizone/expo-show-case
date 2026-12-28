# 0001 The kit is installed from its public address, as anyone would

Date: 2026-12-27 · Status: accepted

## Context

The kit and this app are made together. The app could import the kit's files directly.

## Options

1. **One repository**, with the components imported: a change shows up right away.
2. **Two repositories**, with the components installed by the shadcn command.

## Decision

Option 2. The app then tests exactly what other people get, and shows what a project with the kit looks like.

## Consequences

- A change to a component takes three steps: change the kit, publish it, install it here.
- The installed files are not linted here. The kit does that.
- ARC-01.
