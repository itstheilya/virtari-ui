---
"virtari": minor
---

Tell an edit from an update. The hashes in `.virtari/installed.json` are now read: `add` and `init` update a file nobody edited, and stop, naming only those files, at a file that was edited or that has no record. `skills sync` follows the same rule for skill files and for older copies of shared documents, where it used to replace and delete them without looking; `--overwrite` replaces them. `diff` prints the lines that differ and says whether each file was edited in the project or only changed upstream, with `--summary` for one line per file and the patch in `--json`.

`init` checks its options and reads the registry before it writes, so a wrong `--registry` or `--skills-dir` leaves no `virtari.json` behind. `--dry-run` reports "Would initialize". On an existing project `--registry` replaces the saved registry and a different `--target` is refused with the reason.

In a project that depends on `react-native` or `expo`, `init` uses the Virtari Native registry, installs the `virtari-ai` item, and writes the Virtari Native contract into `AGENTS.md` instead of the web one. `virtari check` runs the native rule checker there and no longer reports web findings on native code; `--platform web|react-native` overrides the detection. The check also skips the skills directory that `virtari.json` names.
