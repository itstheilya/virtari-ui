---
"virtari": minor
---

Install only the AI skills a project needs. `init` installs the start, task and foundation skills of the project's areas and the skills of the installed items, `add` brings the skill of each item it installs when skills are enabled in `virtari.json`, and `skills add` with no name covers the same set. A named skill or `--area` still installs exactly that, and `skills sync` refreshes the installed skills. Shared documents are kept once, in the skill that owns them, instead of in every package skill, so the published package and a fresh install are a fraction of their former size. An edited skill file is left alone by `init` and `add`.
