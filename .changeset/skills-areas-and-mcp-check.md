---
"virtari": minor
---

Add `--area react|react-native|design-file|all` to `virtari skills add`, `sync` and `list`. The bundle now carries task skills for React (new project, screens, theming, review), the design file and, once Virtari Native ships, React Native; a project receives the React Native skills by default only when it depends on `react-native` or `expo`. The checker exports `checkSources` and `inventoryFromStyles`, so the MCP server runs the same rules on code passed as text.
