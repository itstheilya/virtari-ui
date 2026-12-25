---
name: virtari-react-migration
description: Use when a React project already has an earlier Virtari version and must move to the current one, or when an upgrade left it half old and half new; covers source installed by the CLI (virtari.json) and the @virtari-packages/* packages, local edits, surface modes, the changed colors and the proof that nothing broke.
---

# Move a project to the current Virtari

Component names, props, token names and utility classes stayed the same. The colors, the surface modes, motion and some markup changed. So the code rarely breaks, and the risk is a project that builds but looks wrong, or that was never really updated.

If this skill is not in the project yet, `npx virtari@latest skills add virtari-react-migration` brings only this skill and refreshes the block in `AGENTS.md`.

## Four traps

1. **The registry is pinned.** `virtari.json` names the release the project started on, and `add` and `diff` read from it, whatever the CLI version. Until step 3 changes it, `diff` compares an outdated project with its own old release. The CLI from 0.2.0 on says which release that is; an older one says "Installed source matches the registry", which is not proof of being current.
2. **Surface modes are separate installs.** `bordered` and `elevated` used to be part of the tokens. A project that sets one of them and does not install it falls back to tonal without an error.
3. **A partial update mixes two versions.** `init` and `add button` both replace the shared tokens. Every installed item is updated in the same pass.
4. **Edited files stop the update.** `add` names them and writes nothing. `--overwrite` deletes those edits, so save them first.

## 1. Find out what the project has

Start on a new branch with a clean working tree and a passing build. Commit `.virtari/installed.json` if it is not in git. Take screenshots of the main screens in light and dark; without them nobody can say later what changed.

```sh
node .agents/skills/virtari-react-migration/references/migration-scan.mjs .
```

The path follows `skills.directory` in `virtari.json`. The scan only reads. It prints the kind of install, the pinned release, the installed items, edited files, the surface modes in use, and the application lines that this upgrade affects, each with its file and line. It reads text, so a mode or class name built at run time is not found.

| The scan says | Do |
| --- | --- |
| source install | continue with step 2 |
| package install | follow [from the packages](references/from-packages.md), then return to step 4 |
| both | finish the source install first, then remove the packages |
| no Virtari install | this is a new project: use `virtari-react-new-project` |

A React Native project has nothing to migrate from a 0.1 release, because those had no native components. Start with `virtari-react-native` when that skill is installed.

## 2. Save the local edits

For every item with an edited file, while `virtari.json` still names the old release:

```sh
npx virtari@latest diff button
```

Lines with `-` are the project's own. Decide for each edit and write the decision down:

| The edit | Do |
| --- | --- |
| rounds an inner part by hand to match its container | drop it; components take the outer radius minus the padding themselves |
| changes a look (color, space, radius, shadow, motion) | drop it, and use a prop, a theme attribute or a token override in application CSS |
| fixes a defect | check whether the new source has the fix; if not, apply it again after the update |
| adds behavior | apply it again after the update |
| only formatting or line endings | drop it, and exclude the target folder from the formatter |

If a formatter or `autocrlf` touched the whole target, every file counts as edited. The diff against the old release shows whether anything real is among them.

Release 0.1.0 names a repository that no longer answers. For that one, pass `--registry https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v0.1.0/registry.json` to `diff`.

## 3. Update everything in one pass

Read the new version with `npx virtari@latest --version`, and use that number for `<version>`:

```sh
npx virtari@latest init --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/cli-v<version>/registry.json --surface <modes>
npx virtari@latest add <every installed item> --dry-run
npx virtari@latest add <every installed item>
npx virtari@latest skills sync
```

- `--surface` takes the modes the scan found, separated by commas. Leave it out for a project that only uses tonal.
- Add `--no-skills` to `init`, and skip `skills sync`, in a project that does not want the AI files.
- The scan prints the item list, ready to paste. It leaves out `virtari-all`, which would also install the new charts, shaders and theme switches with their dependencies.
- If `init` or `add` stops at edited files, compare its list with the decisions from step 2. Pass `--overwrite` only when every named file has one. Then apply the kept edits again, by hand, onto the new source.
- To carry a large edit over, merge three versions with `git merge-file -p <edited> <old release> <new>`. The edited file comes from `git show HEAD:<path>`, and the old one from the pinned release, at the path in the `+++` line of the diff.
- Change the version inside `$schema` in `virtari.json` by hand. `init` leaves it.
- An old project has no record for its skill files, so `skills sync` lists them and leaves them. If nobody edited them, run `npx virtari@latest skills sync --overwrite`.
- Dependencies already in `package.json` keep their range. Compare them with the new ones if the build reports a type error inside the target.

Commit this step alone. A reviewer can then tell generated source from hand-made changes.

## 4. Decide the look with the person

The brand color went from blue to violet and the accent from orange to lime. Ask the person once which of these they want, and use the first while waiting, because it is one attribute to undo:

| Choice | Do |
| --- | --- |
| the project has its own brand | keep it, and check the accent: see below |
| take the new look | nothing |
| keep the old colors | copy [previous-brand.css](references/previous-brand.css) into the application's styles, import it after the Virtari stylesheet, and set `data-brand="previous"` on `<html>` |

A project with its own brand is not finished. The text on a solid accent, `--vds-color-on-accent`, is now dark, because lime needs it. A brand that sets its own dark accent must set this token too. The gray scale also takes the violet hue; set `--vds-neutral-hue` and `--vds-neutral-chroma` to the brand's own.

## 5. Fix the application code

Work through the scan's list with [what changed since 0.1](references/changes-since-0.1.md) open. It names each change, how to find it and what to do. Then run the scan again.

Next, run `npx virtari check`. The 0.1 releases had no check, so an old project can show many findings that this upgrade did not cause. Fix the ones on `VDS025` and on names that do not exist now. Report the number of the rest, and leave them for `virtari-react-review` unless the person wants them in this change. Never add a `virtari-allow` exception to get past them.

## 6. Prove it

All of these hold before the work is called done:

- `npx virtari diff <every installed item> --summary` lists only the edits that were kept on purpose, and the registry in `virtari.json` names the new release.
- `npx virtari doctor` reports a healthy source.
- Typecheck, tests and the production build pass. Update a snapshot only after reading its difference.
- The screens from step 1 were looked at again at 375, 768 and 1280 wide, in light and dark, and in right-to-left if the application uses it. Look at a form, a menu opened inside a dialog, a table, a toast and anything on an accent color.
- With `bordered` or `elevated`, cards and fields visibly have their line or shadow.
- Fields, checkboxes and selects still submit the same names and values.

Report the old and the new version, which local edits were dropped, kept or replaced, the look the person chose, the findings left over, and what was not looked at. To undo everything, revert the branch and run the package manager's install.
