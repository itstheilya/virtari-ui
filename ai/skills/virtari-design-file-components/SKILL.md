---
name: virtari-design-file-components
description: Use when adding a component, a variant, a state or a new page of components to the Virtari design file, or when repairing a component set whose variants overlap or are misaligned.
---

# Add or change a component in the design file

Read `virtari-design-file` first for the session, the commands and the audits. This skill is the order of work for one component set.

## Before drawing

1. Find the code contract. With the Virtari MCP server call `get_record` with collection `packages` and the package ID (for example `react-button`); without it read the package skill's API reference. Write down the props that change the look and their values. Those become the variant properties.
2. Find the tokens the component uses in its `*.tokens.css` source (`read_source`), and the matching variables in the file (`variable.list`). Every fill, stroke, radius, height, padding and gap of the component must be bound to one of them.
3. Check whether the set already exists: `node.find {name, type: "COMPONENT_SET"}`. Extend a set that exists; do not start a second one.

## Build one variant, then multiply

1. Build the default variant as a frame with auto layout. Height bound to the size variable, horizontal padding and gap bound to `space/*` variables, radius bound to the Radius variable for its role (for a layer nested in a rounded one: inner radius = outer radius minus the gap (border plus padding), never below zero), fill and text bound to Theme variables, text with a text style.
2. Name its layers after their parts: `Label`, `Icon`, `Track`, `Thumb`, `Indicator`. The same part has the same name in every variant, so edits can be applied to all variants at once (`component.multiEditVariants`).
3. Make it a component, then add variants with `component.addVariant {id, property, value}`. Property names are the prop names with a capital; values are the code's values. Read an existing set with `component.properties` and copy its spelling exactly.

| Code | Design file |
| --- | --- |
| `color="primary"` | `Color=primary` |
| `variant="outline"` | `Variant=outline` |
| `size="sm"` | `Size=sm` |
| rest, hover, focus-visible, active, disabled, invalid, loading | `State=Default`, `State=Hover`, `State=Focus`, `State=Pressed`, `State=Disabled`, `State=Invalid`, `State=Loading`. State values are capitalised words because no prop carries them. |
| a boolean prop such as `fullWidth` | a boolean property, not a variant |
| children text | a text property bound to the `Label` layer |
| an icon slot | an instance-swap property with the Icons page components preferred |

4. Keep the main matrix (`Color × Variant × Size`) in one set and the states in a second set named `<Component> States`, so neither grows past what fits on a page.

## Lay the set out

- Layout `grid`, column gap 32, row gap 24, padding 32. One variant axis per column where possible.
- Small controls are centred in their cell. Fields, cards and other tall variants align to the top.
- If a variant shows a focus ring, a bubble, tick labels or a shadow outside its bounds, raise the row gap until it is larger than what is drawn (the Slider set uses 56).
- Above the set: the title text, then the description 44 below it, then the set 100 below the description. The next section's title starts 100 after the set.

## States must look like the code

- Focus on something that is pressed: the focus ring is drawn outside the control with the focus ring variable. It is never an inner border and never removed.
- Focus on a text field: its own 1px edge turns to the focused field border color. No ring and no glow. An editor has no frame at all, only the caret.
- Disabled: the disabled color roles, not lowered layer opacity on a colored control.
- Invalid: the danger border role plus the message text. Color is never the only cue.
- Loading: the label keeps its width; the spinner replaces the icon or sits over the label.

## Finish

1. `design.audit {scope: "page"}`: no high finding, no `token.hardcoded-color`, no `token.hardcoded-number`.
2. The overlap audit from `virtari-design-file`: no finding. Run it on every page whose content moved, not only the edited set.
3. Preview the set with the Theme mode set to Dark and to Dark OLED, the Radius mode set to Pill, and the Surface style mode set to Bordered and Glass. Nothing may lose its edge, its text or its focus ring.
4. Give the set a `description`, and a `docsUrl` when a documentation page exists (`node.set`).
5. `design_save`, then report the audit results.
