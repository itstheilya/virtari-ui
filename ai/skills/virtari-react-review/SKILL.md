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

| ID | Fails on | Do instead | Checked by |
| --- | --- | --- | --- |
| VDS001 | hex, `rgb()`, `hsl()`, `oklch()` or a named color, in CSS, style objects or color props | a color role from the tables above | virtari check |
| VDS002 | px, rem, em or viewport units in margin, padding, gap or inset; border widths other than 1px and 2px; a token scaled by an arbitrary factor; a raw length passed as a prop | a spacing role or `--vds-space-*` | virtari check |
| VDS003 | px, rem or em in width, height, `flex`, flex-basis or grid tracks | `--vds-size-*`, the width tokens, `%`, `fr`, or content sizing | virtari check |
| VDS004 | any literal radius, including `50%` and `9999px` | a `--vds-radius-*` role | virtari check |
| VDS005 | a hand-written `box-shadow`, `text-shadow`, `filter` or `backdrop-filter` | an elevation role | virtari check |
| VDS006 | literal font size, line height, weight, family or tracking, including keywords such as `small` | the type tokens, `Text`, `Heading` | virtari check |
| VDS007 | any layer number other than `auto`, `0`, `1`, `-1`, including one in a fallback | a `--vds-z-*` role | virtari check |
| VDS008 | literal durations, `cubic-bezier()`, `steps()`, keyword easings, `transition: all`, a transition that names no property | `--vds-transition-*`, `--vds-duration-*`, `--vds-ease-*` | virtari check |
| VDS009 | an application custom property, SCSS or Less variable, or mixin argument that carries a raw length, color or duration | build it from Virtari tokens | virtari check |
| VDS010 | `var(--vds-…)` naming a token that is not installed | a real name; the checker suggests the closest | virtari check |
| VDS011 | declaring a new `--vds-*` name in application code | override an existing token, or use an `--app-*` name built from tokens | virtari check |
| VDS012 | a `vds-u-*` class that is not generated, including arbitrary values, `hover:` variants and names built by concatenation; utilities used without importing their stylesheet | a class from the utility inventory | virtari check |
| VDS013 | Tailwind-style classes (`flex gap-4 p-6`) that no stylesheet defines | layout primitives or `vds-u-*` | virtari check |
| VDS014 | `@media` and `@custom-media` widths other than the five breakpoints | 640, 768, 1024, 1280, 1536px | virtari check |
| VDS015 | `var(--vds-color-primary-9)` and other numbered ramp steps | a semantic color role | virtari check |
| VDS016 | a `background` built with `color-mix()` | a surface role; all surfaces come from one neutral scale | virtari check |
| VDS020 | `margin-left`, `padding-right`, `left`, `right`, `text-align: left`, `border-top-left-radius`, four-value shorthands with different left and right sides | logical properties | virtari check |
| VDS021 | `position: absolute` or `fixed` in CSS, style objects, custom properties, or the `vds-u-absolute` and `vds-u-fixed` utilities | layout primitives and overlay components | virtari check |
| VDS022 | negative margins, negative insets, `translate` and `matrix` transforms | change the parent's gap or padding role | virtari check |
| VDS023 | `!important` | plain selectors; Virtari styles are layered and lose to them | virtari check |
| VDS024 | `outline: none`, `0`, `transparent` or `hidden`, except under `:focus:not(:focus-visible)` | keep the shared focus ring | virtari check |
| VDS025 | `data-surface-style` with a value the installed tokens do not define, or set on a single card, field or control | set the mode once, on the root or a large region | virtari check |
| VDS026 | a horizontal `TabsList` or `SegmentedControl` directly under another one, or first in the panel of horizontal tabs | one selector, and the second level as in "One level of selection" | virtari check |
| VDS027 | `text-decoration: underline` or `text-underline-offset` on a selector for the current item (`[aria-current]`, `[data-current]`, `[data-active]`, `[aria-selected]`) | `Nav variant="underline"` inside `Header`, or `Tabs`, which put the marker on the bar's line | virtari check |
| VDS030 | raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>`, `<hr>`, also through `createElement`, `as=` or `motion.*`; `role="button"` and similar on a plain element; click handlers on non-interactive elements | the Virtari component | virtari check |
| VDS031 | importing `@virtari-packages/*` in a project that has `virtari.json` | import from the local target | virtari check |
| VDS032 | a form control with no `id`, wrapping label or field, `aria-label` or `aria-labelledby`; an icon-only or empty button with no `aria-label` | a bound `Label`, or `aria-label`; for `Select`, name the `SelectTrigger` | virtari check |
| VDS033 | `size`, `width`, `height` or a size style on an icon inside a component that has text: `Button`, `Toggle`, `TabsTrigger`, `SegmentedControlItem`, `Chip`, `Badge`, `NavItem`, `InputField`, `InputIcon`, menu, command and select items, `Heading`, `Text`, `Label`, a card, dialog or drawer title, `AlertIcon` and the like; or a sized icon beside a `Heading` or `Text` in a `Cluster` | leave the size out; the component sets it. Beside a heading or a text, use its `leftSection`. See "Icons beside text" | virtari check |
| VDS090 | a `virtari-allow` comment with no rule ID, more than one rule ID, a reason shorter than three words, or no matching finding | write the reason, or delete the comment | virtari check |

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
