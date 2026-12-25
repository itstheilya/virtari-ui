---
name: virtari-react-new-project
description: Use when starting a new React application on Virtari or adding Virtari to an existing one; covers virtari init, the stylesheet imports, theme attributes on the root, installing components, connecting the MCP server and proving the setup with a first checked screen.
---

# Start a project on Virtari

Virtari installs as source you own. After setup the components live in your repository under one folder, and the agent contract, the skills and the check travel with them.

## Set up

1. From the application root run `npx virtari init`. It writes `virtari.json` (the `target` folder, `src/virtari` unless `--target` says otherwise), installs the base styles, installs the skills under `.agents/skills` and adds a managed block to `AGENTS.md` plus a `CLAUDE.md` that points to it.
2. Import the base stylesheet once at the application entry, before any other application CSS:

   ```ts
   import "./virtari/styles/index.css";
   ```

   It loads the cascade layer order, the reset and every token. Component styles come with each component.
3. Add what the first screen needs, by item name from `npx virtari list`:

   ```sh
   npx virtari add layout text button card input
   ```

   Dependencies between Virtari items are installed with them. Import from the local target, for example `import { Button } from "./virtari/components/button"`. Never import `@virtari-packages/*` in a project that has `virtari.json`.
4. Only if the application uses `vds-u-*` utility classes: `npx virtari add virtari-utilities`, then import `./virtari/styles/utilities/index.css` once, after the base stylesheet.
5. Set the theme on the root element. Every attribute is optional; without them the application is light, tonal and soft.

   ```html
   <html data-theme="light" data-surface-style="tonal" data-radius="soft" dir="ltr">
   ```

   Virtari does not follow the operating system's color scheme by itself. To follow it, set `data-theme` from `matchMedia("(prefers-color-scheme: dark)")` before first paint. See `virtari-react-theming` for brand color, the five surface modes and radius.

## Connect the tools

- **Check.** `npx virtari check` reads the application code and fails on anything that breaks the design rules. Add it to the project's test or lint script and to CI, so it runs without anyone remembering.
- **Skills.** `init` installs the skills the project needs and `add` brings the skill of each item it installs. `npx virtari skills list` shows every skill the CLI carries; `npx virtari skills sync` refreshes the installed ones after an upgrade. `--area react`, `--area react-native` or `--area design-file` names every skill of one area.
- **MCP server.** In a checkout of the Virtari repository run `pnpm install`, `pnpm ai:build` and `pnpm mcp:build`, then register `apps/mcp/dist/server.mjs` with the coding agent as a local stdio server:

  ```json
  { "mcpServers": { "virtari": { "command": "node", "args": ["/absolute/path/to/virtari-ui/apps/mcp/dist/server.mjs"] } } }
  ```

  The server answers `get_started`, searches components, tokens, icons, rules, motion and surface modes, and runs the same check on code passed as text (`check_code`).

## Prove the setup

Build one real screen before anything else, using `virtari-react-screens`. The setup is right when all of these hold:

- `npx virtari check` prints that the check passed, and its inventory line shows the installed tokens. An inventory of zero means the target folder is wrong.
- The page shows the Virtari font, colors and spacing. Unstyled components mean the base stylesheet import is missing or comes after application CSS.
- Switching `data-theme` to `dark` on the root changes every surface and text color. Anything that stays the same was written with a raw value.
- `dir="rtl"` mirrors the layout with nothing misplaced.

## Keep it healthy

- `virtari.json` pins the release that `add` and `diff` read. To move to a newer one, use `virtari-react-migration`.
- Update a component with `npx virtari add <item>`. Files you have not edited are updated; if you edited one, the command stops and names it. Read `npx virtari diff <item>`, which prints the lines that differ, then pass `--overwrite` only if your edit may go. The CLI never overwrites an edit silently.
- `npx virtari doctor` reports a broken or partial installation.
- Application CSS never declares a new `--vds-*` token. Override existing ones for theming, and use your own prefix for anything new, built from Virtari tokens.
