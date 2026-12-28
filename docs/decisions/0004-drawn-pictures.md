# 0004 Pictures are drawn in code

Date: 2026-12-27 · Status: accepted

## Context

The design has photos, cartoon characters and real brand names. The design file is CC BY 4.0, but it is not clear that
this covers them.

## Options

1. **Use them, with credit.**
2. **Free stock photos.**
3. **Draw simple landscapes and clothes as SVG**, and use emoji for people and animals.

## Decision

Option 3. There are no rights to check, and the app stays small.

## Consequences

- It looks a little different from the design.
- The drawings are in `scene.tsx`, `product-art.tsx` and `onboarding-art.tsx` in `src/components/`.
- ARC-07.
