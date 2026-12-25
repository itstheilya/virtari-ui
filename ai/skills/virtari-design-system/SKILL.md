---
name: virtari-design-system
description: Use when starting, implementing, or reviewing any UI in a Virtari project, in React, in React Native or in the Virtari design file; routes to the right area, then discovers existing components before composing or creating UI with Virtari tokens and utilities.
---

# Work with Virtari

## Pick the area first

Interface gets made in 3 places. Each has its own rules and its own check, and work is not done until that check passes.

| You are working in | Start with | Done when |
| --- | --- | --- |
| React or plain web code | this skill, from "Discover before implementation" on | `virtari check` with no findings |
| The Virtari design file (the canvas) | `virtari-design-file` | `design.audit` with no high finding, and no overlap |
| React Native or Expo code | `virtari-react-native` | typecheck, tests and the native rules |

Component names, variant names and values, token roles and the surface modes are the same everywhere, so a decision made in one area carries to the others. Never mix areas: no CSS variables in React Native, no hand-typed values on the canvas.

Task skills for React:

- `virtari-react-new-project`: start a new application on Virtari, from `virtari init` to the first checked screen.
- `virtari-react-migration`: move a project from an earlier Virtari version, or from the `@virtari-packages/*` packages, to the current one.
- `virtari-react-screens`: build a whole screen (application shell, form, dashboard, table, settings, sign-in) from layout primitives without overlap.
- `virtari-react-review`: review or repair existing interface against the rules.
- `virtari-component-decisions`: read before choosing, creating, wrapping or editing any component. It holds the choice table, the ladder from use to create, the edit rules and the class rules.
- `virtari-design-to-code`: turn a frame of the design file into React or React Native code.

## Discover before implementation

1. Read `virtari.json`. Treat its `target` as the authoritative application source. Import `<target>/styles/index.css` once at the application entry (core and tokens), and `<target>/styles/utilities/index.css` there too when `vds-u-*` classes are used. Import components from `<target>/components/<item>`.
2. Search that target for an existing component and inspect its public exports. Also search the registry with `virtari list`; with MCP, call `list_records` for packages, examples, tokens, and utilities, then `get_record` for candidates.
3. If the registry contains the component but the target does not, run `virtari add <item>`. Import the installed editable source. Do not reproduce an available component with raw markup or application-local CSS.
4. Read `virtari-foundation-design-rules/references/source.md` once per task. It holds the lookup tables for spacing, size, shape, color, elevation and motion, and the layout rules that prevent overlapping components. Look values up; never estimate them.
5. Read the focused package skill from [the discovery index](references/index.md). Use `read_source` only when types, behavior, or complete example context are needed.

## Compose when no component exists

Start with semantic HTML and installed Virtari primitives. Prefer Main, Section, Container, Stack, Cluster, Row, Col, Grid, Header, Nav, and existing controls before adding a reusable abstraction. Use exact `vds-u-*` utilities from the utility inventory; there is no arbitrary-value or Tailwind parser.

Create a reusable component only when the composition needs a stable API. Follow the local package structure: `Component.tsx`, `Component.tokens.css`, `Component.css`, and `index.ts`. Use a `vds-<component>` namespace, native semantics, accessible names, keyboard behavior, visible focus, RTL-safe logical properties, and consumer event-handler composition.

A component token file consumes existing semantic `--vds-*` variables. Do not declare new custom properties by default, copy raw colors, spacing, radius, shadow, typography, or motion values, or invent utility classes. When no existing token expresses a reusable need, update the authoritative Virtari token source as a design-system change before using it in application code.

## Icons beside text

Never give an icon beside text a `size`. The component that holds the text sets it: `<Button leftSection={<IconPlus />}>`, `<InputField leftSection={<IconSearch />}>`, `<Heading leftSection={<IconUsers />}>`, `<Text leftSection={<IconCheck />}>`. One icon size per text size, everywhere: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32, 30 takes 36. If the icon looks too small, the control or the text is too small. Only an icon that stands alone has a size.

## Verify

Run `virtari check` after every UI change and fix every finding before reporting the work as done. It fails on raw colors and lengths, invented tokens and utilities, Tailwind classes, raw form elements, out-of-flow positioning, physical left/right properties, `!important`, removed focus outlines and unnamed controls. Do not add a `virtari-allow` exception to make it pass without asking the person.

Adapt complete examples with their state and imports; documentation sections are not application shells. Check responsive layout, surfaces, nested radius, text/icon alignment, focus, keyboard, form serialization, disabled/error states, RTL, themes, reduced motion, and high contrast. Match the installed registry revision and documented limitations.
