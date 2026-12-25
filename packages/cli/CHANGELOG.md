# virtari

## 0.3.0

### Minor Changes

- bf38bfa: Tell an edit from an update. The hashes in `.virtari/installed.json` are now read: `add` and `init` update a file nobody edited, and stop, naming only those files, at a file that was edited or that has no record. `skills sync` follows the same rule for skill files and for older copies of shared documents, where it used to replace and delete them without looking; `--overwrite` replaces them. `diff` prints the lines that differ and says whether each file was edited in the project or only changed upstream, with `--summary` for one line per file and the patch in `--json`.

  `init` checks its options and reads the registry before it writes, so a wrong `--registry` or `--skills-dir` leaves no `virtari.json` behind. `--dry-run` reports "Would initialize". On an existing project `--registry` replaces the saved registry and a different `--target` is refused with the reason.

  In a project that depends on `react-native` or `expo`, `init` uses the Virtari Native registry, installs the `virtari-ai` item, and writes the Virtari Native contract into `AGENTS.md` instead of the web one. `virtari check` runs the native rule checker there and no longer reports web findings on native code; `--platform web|react-native` overrides the detection. The check also skips the skills directory that `virtari.json` names.

- 4a0b9d8: Crystal glass is a surface mode with a package and an install of its own: `virtari init --surface crystal-glass`, or `virtari add surface-crystal-glass`. It is liquid glass that is light enough for a long page on a phone. What moves under the finger is drawn live, what scrolls with the page is drawn once while the page rests, and bars and menus keep the stylesheet's glass. Turn it on with `useCrystalGlass()` or `enableCrystalGlass(root)`; an app that offers both passes `mode: "liquid"` and sets `data-vds-liquid-mode`.

  Liquid glass is liquid on every device and never becomes crystal by itself. Its package has no crystal code. `enableLiquidGlass(root, { plan })` lets another mode decide which parts are drawn, and when.

- a98fb42: Add the `virtari-react-migration` skill: it moves a project from an earlier Virtari release, or from the `@virtari-packages/*` packages, to the current one. It carries a read-only scan that finds edited files, surface modes that are not installed and the application lines the upgrade affects, the list of changes since 0.1, and a stylesheet that keeps the previous brand colors. Install it in an older project with `virtari skills add virtari-react-migration`.
- 55a26b0: An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

  `Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.

- d560e32: Install only the AI skills a project needs. `init` installs the start, task and foundation skills of the project's areas and the skills of the installed items, `add` brings the skill of each item it installs when skills are enabled in `virtari.json`, and `skills add` with no name covers the same set. A named skill or `--area` still installs exactly that, and `skills sync` refreshes the installed skills. Shared documents are kept once, in the skill that owns them, instead of in every package skill, so the published package and a fresh install are a fraction of their former size. An edited skill file is left alone by `init` and `add`.
- 021627f: `add`, `diff` and `doctor` say when a project follows an older Virtari release than the CLI, and how to move it. Before, `diff` reported that an outdated project matched the registry.
- 01700a3: A line marker and the line under it are one. Underlined tabs show their indicator at full thickness on the rule of the list, and inside a `Header` both underlined tabs and `Nav` take the full height of the row, so the marker lies on the header's bottom line. Code keeps its indent when the line number gets a second digit. `virtari check` reports a second row of tabs or segments under the first (`VDS026`) and a marker that floats above the line of its bar (`VDS027`); the native check has the first as `VDN027`.
- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

- 053a963: Add `--area react|react-native|design-file|all` to `virtari skills add`, `sync` and `list`. The bundle now carries task skills for React (new project, screens, theming, review), the design file and, once Virtari Native ships, React Native; a project receives the React Native skills by default only when it depends on `react-native` or `expo`. The checker exports `checkSources` and `inventoryFromStyles`, so the MCP server runs the same rules on code passed as text.
- 6eff65f: Add the source-first Virtari CLI with init, selective component installation, dependency resolution, diff, dry-run, overwrite protection, and doctor commands. Publish the complete component collection through a shadcn-compatible GitHub source registry.

### Patch Changes

- 635fd4a: The project contract written by `virtari init` and `virtari skills add` now points to the `virtari-component-decisions` skill, and the skill bundle carries it: which component fits which need, when a new component may be made, when installed source may be edited and which classes may be written.
- 8616d20: `virtari init --surface <mode>` and `virtari add surface-<mode>` against the Virtari Native registry now say how to turn the mode on in React Native, `<VirtariProvider surfaceStyle={…}>`, instead of naming the `data-surface-style` attribute of the web.
- f0eef7e: Load the public registry when the `GITHUB_TOKEN` in the shell has no access to its repository.
