---
name: virtari-react-review
description: Use when reviewing, auditing or repairing existing React interface built with Virtari, or when asked why components overlap, look misaligned or break in dark mode, right-to-left or on a phone; runs the check, then covers what the check cannot see.
---

# Review interface against the Virtari rules

A review has two halves. The first is automatic and complete; the second needs eyes. Report both, and say plainly which parts were not looked at.

## 1. Run the check with exceptions off

```sh
npx virtari check --no-allow --json
```

With the MCP server, pass the files to `check_code` with `ignoreExceptions: true` instead. Every finding has a rule ID, a line and the fix. Group the report by rule, most frequent first; a rule that fires thirty times is one decision, not thirty.

Then run it again without `--no-allow` and read the `allowed` list. Each `virtari-allow` comment is a claim that a rule does not apply. Reject a reason that only restates the code, and reject any exception on VDS021 or VDS022 that is not an overlay anchored to its own trigger.

{{rules:react}}

## 2. Look at what the check cannot see

Render the screen at 375, 768 and 1280 wide, in light and dark, and with `dir="rtl"`. For each, answer:

| Question | A wrong answer usually means |
| --- | --- |
| Does anything overlap, clip or scroll sideways? | a fixed height on text, a fixed width, or content longer than the design assumed |
| Is the gap inside each group smaller than the gap between groups? | the wrong `gap` step, or margins added on children |
| Does every surface separate from what is behind it in the active surface mode? | a hand-made surface, or two nested surfaces on the same role |
| Does the corner of every nested part follow its container (inner radius = outer radius minus the gap (border plus padding), never below zero)? | the same radius on both levels, a part squarer than the container it sits in, or a card or option drawn as a capsule |
| Is each color the right role, not just a valid token? | a status color used for decoration, or muted text on a tinted surface |
| Can every control be reached and operated by keyboard, with a visible focus ring, and does a focused text field show its ink edge without a ring or glow? | a `div` with a click handler, or an outline removed by a parent's `overflow` |
| Is every icon as large as its text asks for (16 beside 12px text, 20 beside 14, 22 beside 16, 24 beside 18, 28 beside 20, 32 beside 24)? | a `size` on the icon, or an icon placed next to a `Heading` or `Text` instead of in its `leftSection` |
| Does every control have a visible label or an accessible name? | a placeholder used as a label, or an icon-only button without `aria-label` |
| Do empty, loading, error and disabled states exist? | only the full state was built |
| Throw inside a page and open an unknown address. Is the error page as tall as its window or region, in its exact middle, with a way on? | no `ErrorBoundary`, or an `EmptyState` or `Alert` in place of `ErrorPage` |
| Does long text (a 40-character name, a translated label) still fit? | truncation without a way to read the rest |
| With reduced motion on, does anything still move? | motion written with raw durations |

## 3. Repair in this order

1. Layout causes first: remove absolute positioning, negative margins and fixed sizes, and rebuild with `Stack`, `Cluster`, `Row`, `Grid`. This removes most overlap by itself.
2. Raw elements next: replace raw `button`, `input`, `select` and `textarea` with the Virtari component, which brings size, focus and states.
3. Values after that: replace each raw value with the role the checker names. When it offers several, choose by meaning (a surface is not a container; text on a solid fill is its `on-` ink).
4. Run the check again until it passes, then repeat the look.

Change the application code, not the installed Virtari source, unless the defect is in the component itself. A defect in a component belongs upstream, in the package.

## Report

State: how many findings before and after, by rule; which exceptions remain and why; what was looked at and at which sizes and modes; what could not be rendered. Never write that a screen was checked visually when it was not rendered.
