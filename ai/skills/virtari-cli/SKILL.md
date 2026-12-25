---
name: virtari-cli
description: "Use when installing, updating, checking or troubleshooting Virtari source with the virtari command line tool. Source-first CLI that installs editable Virtari source for React and React Native with transitive dependencies, protection of edited files, line diffs, the design-rule check and health checks."
---

# virtari

The command line tool that installs Virtari as source the project owns, updates it, and checks application code against the design rules. There is nothing to import from it. This is a snapshot of version 0.2.0; `npx virtari --help` and `npx virtari check --help` in the project describe the installed one.

## Commands

| Command | What it does |
| --- | --- |
| `virtari init` | Writes `virtari.json`, installs the base, the skills and the managed block in `AGENTS.md`. `--surface <mode,...>` adds surface modes, `--target` and `--skills-dir` choose the folders, `--no-skills` leaves the AI files out. Nothing is written until the registry has loaded. In a project that depends on `react-native` or `expo` it uses the Virtari Native registry and writes the React Native contract. |
| `virtari add <item...>` | Installs items with the Virtari items they depend on, and the skill of each. On an installed item it updates the files nobody edited and stops, naming them, at files that were edited. `--overwrite` replaces those. |
| `virtari diff <item...>` | Prints the lines that differ between the project and the registry, and says for each file whether it was edited here or only changed upstream. `--summary` prints one line per file, `--json` is for tools. |
| `virtari list` | Every installable item of the registry in `virtari.json`. |
| `virtari check [path...]` | The design-rule check. Exits 1 on any finding. In a React Native project it runs the native checker that the `virtari-ai` item installs. |
| `virtari doctor` | Reports a missing target, leftover package imports, a missing install record or missing AI files. |
| `virtari skills list`, `add`, `sync` | `add` installs the skills the project uses, a named skill or an `--area`. `sync` refreshes installed skill files that nobody edited and lists the edited ones; `--overwrite` replaces those too. |

`--dry-run` previews `init`, `add` and `skills` without writing. `--cwd <dir>` runs any command in another folder. The record of what was installed, with a hash for each file, is `.virtari/installed.json`; commit it, because it is how an edit is told from an older version.

## Rules for using it

- Run virtari init once, import the installed styles/index.css at the application root, then add only the component items the application needs.
- Import installed components from the local target in virtari.json. Source-owned projects must not add @virtari-packages/* runtime imports.
- Update an installed item with virtari add <item>. Files nobody edited are updated; an edited file stops the command and is named. Read virtari diff <item>, which prints the lines that differ, and pass --overwrite only after reviewing local changes. --dry-run previews any install.
- Commit .virtari/installed.json. It holds the hash of every installed file, and without it the CLI treats every file that differs as edited.
- In an Expo or React Native project, virtari init uses the Virtari Native registry, writes the React Native contract and installs the virtari-ai item; virtari check then runs the native rules (VDN), never the web rules.
- The root registry.json is compatible with shadcn GitHub registries; package source remains authoritative and pnpm registry:build regenerates transformed files.

## Known limits and mistakes to avoid

- Third-party React and behavior dependencies remain normal package dependencies; source ownership removes the Virtari black box, not the React runtime.
- Do not edit generated registry files. Change packages/*/src, rebuild the registry, and commit both source and generated output.
- Preserve the MIT notice when distributing substantial portions of Virtari source.

Related package IDs: `core`, `tokens`, `utils`, `primitives`. [Source files of this snapshot](references/api.md).

## Always

- Never copy component source by hand or from another project. Install it with `virtari add <item>`, so its dependencies, its install record and its skill come with it.
- Never pass `--overwrite` to get past a refused update before reading `virtari diff <item>`. The files the message names hold edits made in this project.
- Never edit `.virtari/installed.json` by hand.
- Done means `virtari check` reports no finding and `virtari doctor` reports a healthy installation.
