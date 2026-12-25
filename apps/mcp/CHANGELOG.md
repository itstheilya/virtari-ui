# @virtari-packages/mcp

## 0.2.1

### Patch Changes

- bf38bfa: `list_records` with `platform` now works in every collection. Examples, tokens, utilities, sources, sections, modes and motion roles are matched by where their source lives, the packages they show and the platforms they describe. A record that names no platform, such as an icon, is kept, and `note` says so or says which platforms the collection has when nothing matched. `check_code` reports a script or stylesheet that does not parse in `syntaxErrors` and answers `ok: false` for it, instead of passing code the rules could not read.
