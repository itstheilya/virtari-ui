# Virtari CLI

Install editable Virtari component source directly into a React project.

```bash
pnpm dlx virtari@latest init
pnpm dlx virtari@latest add button input dialog
pnpm dlx virtari@latest add virtari-utilities
pnpm dlx virtari@latest add virtari-all
```

`init` also installs the portable AI skills the project needs in
`.agents/skills` (the start, task and foundation skills, and one skill for each
installed item; `add` brings the skill of each item it installs) and adds a managed Virtari contract to the project's
`AGENTS.md`. The contract requires an agent to search the local source and
registry before creating UI, install an existing component when available,
and use only documented Virtari variables and utilities when composing a
missing component.

```bash
pnpm dlx virtari@latest skills list
pnpm dlx virtari@latest skills add
pnpm dlx virtari@latest skills sync
```

Use `--no-skills` with `init` to opt out, or `--skills-dir <path>` to select a
different project-local skill directory. `skills add <name...>` installs only
the selected focused skills, each with the skill that owns the documents it
links. Omitting names covers what the project uses, `--area all` installs every
skill, and `skills sync` refreshes the installed skills after an upgrade. The
CLI records what it wrote in `.virtari/installed.json`, so a skill file you
have not touched is refreshed and one you edited is listed and left alone. The
same holds for a file that an older CLI installed without a record. Pass
`--overwrite` to replace those.

Run `pnpm dlx virtari@latest list` to discover every installable item. Pass one
name for a single component, several names for a feature set, or `virtari-all`
for every component and the utility stylesheet. `virtari-all` brings no surface
mode other than tonal; add those with `surface-<mode>`.

The source is written to `src/virtari` by default. Change `target` in
`virtari.json` to move the complete tree. Internal imports are relative, so the
source remains portable and does not depend on Virtari runtime packages.

`virtari add` on an installed item updates it. A file you have not edited since
the CLI wrote it is replaced quietly. A file you edited stops the command
before anything is written, and the message names only those files; so does a
file that differs in a project whose `.virtari/installed.json` has no hash for
it. `virtari diff button` prints the lines that differ and says for each file
whether it was edited here or only changed upstream (`--summary` for one line
per file, `--json` for tools). Edited files are never overwritten unless
`--overwrite` is supplied explicitly.

`init` reads the registry and checks every option before it writes, so a wrong
`--registry` leaves no `virtari.json` behind, and `--dry-run` writes nothing.
On a project that already has `virtari.json`, `--registry` replaces the saved
registry and `--target` is refused, because init does not move installed
source.

## React Native

In a project that depends on `react-native` or `expo`, `init` without
`--registry` uses the Virtari Native registry of the same release. With a
native registry it installs the `virtari-ai` item as well, writes the Virtari
Native contract into `AGENTS.md` instead of the web one, and `virtari check`
runs the native rule checker (`<target>/ai/virtari-native-check.mjs`, rules
`VDN`) with the same options. The web rules are not run on native code;
`virtari check --platform web` forces them when a project is recognized
wrongly.

The same items are available through the official shadcn GitHub registry
protocol:

```bash
pnpm dlx shadcn@latest add itstheilya/virtari-ui/button#cli-v0.2.0
```

The CLI reads the matching release tag by default. Set
`VIRTARI_REGISTRY_TOKEN` for an authenticated private GitHub source registry.
