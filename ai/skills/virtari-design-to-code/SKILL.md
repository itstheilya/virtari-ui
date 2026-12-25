---
name: virtari-design-to-code
description: Use when turning a frame, screen or component of the Virtari design file into React or React Native code, or when checking that code matches a design; maps layers, variants, variables and auto layout to components, props, tokens and layout primitives.
---

# From the design file to code

The design file and the code share names on purpose. Translate names; never copy pixel values.

## Read the design

1. `node.get` the frame with `fields: ["name", "type", "layout", "boundVariables", "mainComponentName", "componentProperties", "characters", "children"]` and enough `depth` to reach the leaves.
2. For every instance, note the main component's name and its properties. For every auto layout frame, note direction, gap, padding, alignment and each child's sizing (`hug`, `fill`, fixed).
3. For every bound variable, note its name (`variable.list` resolves an ID). A value with no binding is a defect in the design: report it, and use the nearest role instead of the raw number.

## Translate

| In the design | React | React Native |
| --- | --- | --- |
| Instance of a component set | the component from `<target>/components/<name>` | the component from `@virtari-packages/native-<name>` |
| `Color=primary, Variant=outline, Size=sm` | `color="primary" variant="outline" size="sm"` | the same props |
| `State=Hover`, `State=Focus`, `State=Pressed` | nothing: the component draws its own states | nothing |
| `State=Disabled`, `State=Invalid`, `State=Loading` | `disabled`, `invalid` (or the field's `error`), `loading` | the same props |
| Vertical auto layout | `Stack` | a `View` in a column with the theme's gap, or the native layout component when one exists |
| Horizontal auto layout that wraps | `Cluster` | a row `View` with `flexWrap` |
| Horizontal auto layout with fill children | `Row` and `Col`, or `Grid` | a row `View` with `flex: 1` children |
| Gap bound to `space/4` (16) | the layout prop that means 16 for that primitive (`gap="md"` on `Stack`), or `var(--vds-space-4)` | `theme.space[4]` |
| Fill bound to a Theme role | the same role as a token, for example `var(--vds-color-surface-container)` | the same role on the theme, for example `theme.color.surfaceContainer` |
| A layer nested in the corner of a rounded one | leave it to the component; for your own element `calc()` of the container role minus its padding token | `innerRadius(outer, gap, own)` |
| Radius bound to a Radius role | `var(--vds-radius-card)` and its siblings | `theme.radius.card` |
| Text style `Body/Base`, `Heading/H2` | `Text` and `Heading` with their `size` prop | the native `Text` and `Heading` |
| Effect style `Shadow/*` | an elevation role; never a hand-written shadow | `Surface` with its role |
| Frame with Surface style mode set | `data-surface-style` on the root or one large region | `surfaceStyle={mode}` on `VirtariProvider`, with the mode object from its `surface-<mode>` install |
| Frame with Theme mode Dark | `data-theme="dark"` on the root | `theme="dark"` on `VirtariProvider` |

The `gap` prop means different distances on different primitives. Read the gap table in `virtari-foundation-design-rules` before choosing a value; never assume `md` is the same everywhere.

## What not to carry over

- Fixed widths and heights of frames. In code, content and the layout primitives size the box.
- Absolute positions. If the design has one outside an overlay preview, it is a defect; build the flow layout the designer meant.
- Hover and focus variants as separate elements. They are states of one component.
- Placeholder copy that only exists to fill the frame.

## Finish

- React: run `virtari check` (or the MCP `check_code` tool) and fix every finding, then compare the rendered page with `design_preview` of the frame at the same width.
- React Native: run the typecheck and tests, then compare a screenshot with the preview in light and dark.
- Report every place where code and design differ on purpose, with the reason.
