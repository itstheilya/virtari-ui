# @virtari-packages/surface-elevated

## 0.2.0

### Minor Changes

- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

### Patch Changes

- a9cb753: In elevated mode, light theme, a field is filled with `neutral-a3` instead of step 1, so it no longer disappears into the card it sits on.
- 809f4b4: The thick violet outline and its glow are gone from everything someone types in.

  - A focused text field turns its own 1px edge to ink, in the gray of the page. The brand color stays in the caret. New roles: `--vds-field-focus-border`, `--vds-field-focus-border-error` and `--vds-field-focus-shadow`. `--vds-color-border-input-focus` is now `neutral-11`; it was `primary-9`.
  - `Editor` and `CodeEditor` draw no frame while they are edited, because the caret marks the place. Forced colors still outline them.
  - Buttons, tabs, cards, checkboxes and select triggers keep one clean 2px ring for the keyboard, without the glow around it. An open select shows the same edge as a focused field.
  - The active part of a date or time field is tinted like selected text instead of filled with the primary color.
  - Removed: `--select-trigger-focus-alpha`, `--combobox-trigger-focus-alpha`, `--date-field-focus-alpha` and their `-soft-alpha` partners. Use the `-focus-border-color` tokens; date fields also have `--date-field-focus-shadow`.

- Updated dependencies [4ec22f1]
- Updated dependencies [c2f01f0]
- Updated dependencies [aeb16a1]
- Updated dependencies [d6baaae]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [2030b9d]
- Updated dependencies [5914a38]
- Updated dependencies [84b707a]
- Updated dependencies [f2badbc]
- Updated dependencies [476658e]
- Updated dependencies [aa2600f]
- Updated dependencies [809f4b4]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [9de190c]
- Updated dependencies [1c6c565]
- Updated dependencies [16a1ed7]
- Updated dependencies [26c4dc7]
- Updated dependencies [e617764]
- Updated dependencies [800f0f5]
- Updated dependencies [8b9ba15]
- Updated dependencies [1a14d0a]
- Updated dependencies [655bc97]
- Updated dependencies [d7df0c9]
- Updated dependencies [9b5353a]
  - @virtari-packages/tokens@0.7.0
