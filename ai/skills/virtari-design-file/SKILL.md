---
name: virtari-design-file
description: Use when reading, adding to or changing the Virtari design file (the design system canvas) through the design tools, or when designing a screen with Virtari components; covers opening a session, auto layout, variables and modes, placing instances, the audits that must pass and saving.
---

# Work in the Virtari design file

The design file holds the same system as the code: the same components, variant names, token roles and five surface modes. The canvas has no compiler, so three things stand in for one: auto layout places every layer, variables supply every value, and two audits run before work is reported as done.

## The loop

1. **Open.** `design_list` gives the file and its `workspaceId`; `design_open` returns a `sessionId` and the page outline. A session is live: people who have the file open see each edit, and the file is saved for everyone about every 15 seconds while it changes. There is no private draft, so never experiment on a real page. Close with `design_close` when finished.
2. **Read before editing.** Find what exists with `node.find` (by `name`, `type` or `component`), `component.list` and `component.properties`. Read one layer with `node.get` and the `fields` you need. Look with `design_preview`.
3. **Edit with instances, auto layout and variables.** Never draw a component from shapes, never place by coordinates inside a frame, never type a color, radius or gap. A nested layer follows its container: inner radius = outer radius minus the gap (border plus padding), never below zero; bind it to the Radius variable nearest to that result. The tables below give the exact commands.
4. **Audit.** Run `design.audit` with `scope: "page"` on every page you touched, then the overlap audit. Fix every high finding and every overlap.
5. **Look.** `design_preview` the edited frames. Switch the Theme mode to Dark and the Surface style mode to another mode on a copy or on the frame and look again.
6. **Save and report.** `design_save` with a title that says what changed. Report what the audits returned, including anything left unfixed.

Group related edits in one `design_batch` call. It is all or nothing and is one undo step, so a failed step leaves the file as it was.

## How the file is organised

- Pages: `Foundations`, `Icons`, then one page per component under divider pages (`- Form controls`, `- Display`, `- Overlays and feedback`, `- Navigation`, `- Layout`, `- Data`), then `Example screens`, `Prototype` and `Motion`.
- A component page holds sections. A section is a title text, a description text and one component set, in that order from top to bottom.
- Variable collections: **Theme** (modes Light, Dark, Dark OLED) for every color role; **Foundations** for `space/*` and sizes; **Radius** (modes Soft, Sharp, Round, Pill); **Surface style** (modes Tonal, Bordered, Elevated, Glass, Liquid glass).
- Styles: text styles `Display/*`, `Heading/H1` to `H4`, `Body/*`, `Label/*`, `Caption`; effect styles `Shadow/xs` to `Shadow/2xl` and `Shadow/inner`.
- Variant properties carry the code's prop names with a capital and the code's values: `Color=primary, Variant=solid, Size=sm`. States live in a `State` property with capitalised values (`State=Hover`, `State=Focus`, `State=Pressed`, `State=Disabled`, `State=Loading`).

List the real names with `variable.list`, `style.list` and `component.list` before using one. Do not guess a variable name.

## Commands for the common jobs

| Job | Command |
| --- | --- |
| Find a component set | `node.find {name, type: "COMPONENT_SET"}`, then `component.properties {id}` for its properties and values |
| Place a component | `instance.create {component, parent}`, then `instance.setProperties {ids, properties: {Color: "primary", Size: "md"}}` |
| Make a container lay out its children | `layout.add {ids, direction: "vertical" \| "horizontal" \| "grid"}` |
| Set gap, padding, alignment, sizing | `node.set` with `gap`, `padding`, `mainAlign`, `crossAlign`, `sizingH`, `sizingV` (`hug` or `fill`) |
| Bind a value to a variable | `variable.bind {ids, field, variable}` with field `fill`, `stroke`, `gap`, `paddingHorizontal`, `cornerRadius`, `fontSize`, `width`, `height` |
| Find values that should be bound | `variable.suggest {scope: "page"}` lists typed values with the variable that holds the same value |
| Apply a text or effect style | `style.apply` |
| Show dark, another surface mode or another radius | `variable.setMode {ids: [frame], collection: "Theme", mode: "Dark"}`. Never retype values for a mode. |
| Put stray absolute layers back in the flow | `layout.detachAbsolutes {ids}` |
| Measure spacing | `measure.padding {id}` and `measure.distances {ids}` |
| Check contrast | `inspect.contrast`, or `design.audit` with `modes: {"Theme": "Dark"}` |
| Get code for a component state | `component.playground {id, properties, language: "react"}` |

## Layout rules that prevent overlap

1. Every frame with more than one child has auto layout. A child is `hug` or `fill`; a fixed size is for icons, avatars and controls whose height is a size variable. An icon beside text follows the text: 16 beside 12, 20 beside 14, 22 beside 16, 24 beside 18, 28 beside 20, 32 beside 24, 36 beside 30.
2. Space between siblings is the parent's gap, bound to a `space/*` variable chosen by relationship: icon and label 4 or 8, label and helper 6, closely related siblings 12, fields and cards 16, sections and surface edges 24, page regions 32. A gap inside a group is smaller than the gap between groups.
3. A component set is a grid auto layout: 32 between columns, 24 between rows, 32 padding, small controls centred in their cell, tall variants aligned to the top. When a variant draws outside its bounds (focus ring, slider bubble, shadow), the row gap is larger than what it draws.
4. A section is a title, the description 44 below it and the set 100 below that. The next title starts 100 after the set. Adding a state makes the set taller, so everything below it must move down; with auto layout on the page frame this happens by itself.
5. Nothing is absolutely positioned except an overlay preview, which sits in its own frame sized to contain the trigger and the open overlay.
6. No layer extends outside its parent, and no two siblings overlap or sit closer than 12.
7. A screen has one row of tabs or segments. A second level is the items together, headings, a Select in the panel header or a list beside the panel, never a second row under the first (`VDF019`).
8. A line marker lies on the bottom stroke of its header and becomes one line with it. The item fills the height of the bar. A bar with no stroke uses a filled marker (`VDF020`).

## Audits

- `design.audit {scope: "page"}` returns `findings` with `rule`, `severity`, `node`, `message` and `fixable`. High findings block: text overflow, clipped content, contrast. Under Virtari's rules `token.hardcoded-color` and `token.hardcoded-number` block too, because a typed value breaks the modes. `design.fix {dryRun: true}` shows what an automatic repair would change; run it for real only on layers you edited.
- `design.assert {scope: "page", failOn: "high"}` fails when a high finding exists. Use it as the last step.
- The overlap audit: read the page with `node.get {id: <page id>, depth: 3, fields: ["name", "type", "absoluteBounds", "children"]}`, save the JSON, and run `node references/overlap-audit.mjs <file.json>`. It prints nothing when no layer overlaps, sits too close or spills. See [overlap-audit.mjs](references/overlap-audit.mjs).

The full rule table with IDs is in [the design file rules](references/rules.md).

## Do not

- Detach an instance to change it. Change the main component, or add a variant.
- Edit a page that another person or agent is working on. Read `history` in the outline and ask if unsure.
- Use `design.fix` on the whole document, rename existing variables, delete variables or collections, or restore a version, unless the person asked for exactly that.
- Report work as done from the command results alone. Look at a preview.
