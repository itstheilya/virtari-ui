---
name: virtari-react-command
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-command. cmdk-based searchable command collection with optional controlled dialog and platform-aware shortcut hints."
---

# @virtari-packages/react-command

Use the existing package and its composition API. Verify the installed version against this snapshot (0.3.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-command`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Compose CommandRoot with CommandInput and CommandList; put CommandGroup, CommandItem, CommandEmpty and optional Loading/Separator inside. CommandFooter goes after CommandList. Equivalent namespaced exports are Command.Root/Input/List/Group/Item/Empty/Loading/Separator/Footer.
- CommandInput takes leftSection (a search icon, hidden from screen readers) and rightSection (a close button or key hint). Give touch users a visible close button there, because they have no Escape key. Hide a CommandFooter of key hints on touch screens.
- CommandDialog is controlled: provide open and onOpenChange. It adds CommandRoot internally, so put Input/List children directly inside the dialog rather than nesting another Root.
- No global hotkey is bound by default. Opt in with hotkey='mod+k' (or a string array); this toggle is allowed while an input is focused. Match any displayed key hint with the actual binding.
- CommandItem shortcut is display-only, rendered by KbdShortcut for the current platform. Bind the real action with the exported useHotkey if a global keyboard action is intended; use item onSelect for palette activation.
- Use item leftSection/rightSection for aligned supporting content. leftSection is aria-hidden, so put the action's accessible text in children. Native cmdk value/filter/shouldFilter and input value/onValueChange behavior are inherited rather than replaced.
- CommandDialog supplies a hidden accessible title by default and restores focus to the actual opener on close. Consumer autofocus handlers can prevent its restoration. Its default md width is the command-specific 40rem ceiling; other sizes use the Dialog ramp. It is held by its top edge, set with --command-dialog-top, so the field stays still while results change.
- Import react-command/styles plus react-dialog/styles for CommandDialog and react-kbd/styles for shortcut badges; component CSS is not auto-imported by JavaScript.

## Known limits and mistakes to avoid

- A shortcut label does not register a handler; avoid duplicate bindings between CommandDialog hotkey and a separate useHotkey for the same toggle.
- DialogContent owns the portal and backdrop used by CommandDialog. Do not add a second DialogPortal or DialogOverlay around it.
- Command is the namespaced object, not a JSX root component. Use Command.Root or CommandRoot.

Related package IDs: `react-dialog`, `react-kbd`, `react-icons`, `utils`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
