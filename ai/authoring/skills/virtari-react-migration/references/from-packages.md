# From the `@virtari-packages/*` packages

Virtari was first distributed as private packages on GitHub Packages. There are two ways forward. Ask the person which one they want.

| Way | Choose it when | Cost |
| --- | --- | --- |
| Move to installed source | the application may own its component code; this is Virtari's main way of distribution | every import path changes once |
| Stay on the packages | several applications share one version, or the registry access is already set up | the packages must be published for this version |

An older project may still use the scope `@virtari/*`. It is the same set of packages under its first name.

## Move to installed source

1. List the packages in use: the scan prints them with the matching items. `react-button` becomes the item `button`; `tokens` and `core` are part of the base; `utilities` becomes `virtari-utilities`; `utils` becomes `virtari-utils`; `primitives` becomes `virtari-primitives`.
2. Run `npx virtari@latest init --surface <modes>`, then `npx virtari@latest add <items>`.
3. Change the imports. The path is relative to the importing file, or uses the project's own alias:

   | Before | After |
   | --- | --- |
   | `@virtari-packages/react-button` | `<target>/components/button` |
   | `@virtari-packages/utils` | `<target>/lib/utils` |
   | `@virtari-packages/primitives/dialog` | `<target>/lib/primitives/dialog` |
   | `@virtari-packages/react-button/styles` | delete: a component loads its own styles |
   | `@virtari-packages/core` and `@virtari-packages/tokens` | one import of `<target>/styles/index.css` at the entry |
   | `@virtari-packages/utilities` | `<target>/styles/utilities/index.css`, after the base |

4. Remove the packages from `package.json`, and the scope's lines from `.npmrc` when nothing else uses them. Leave no `@virtari-packages/*` import: two copies of a component do not share their context, so a menu or a form field from one copy does not find the other.

## Stay on the packages

1. Update all of them together: `pnpm up "@virtari-packages/*" --latest`. Read the installed versions afterwards. If `@virtari-packages/surface-bordered` cannot be found, this version is not published there yet; stop and tell the person.
2. Surface modes are packages now. For a mode in use, add it and import it after the tokens:

   ```css
   @import "@virtari-packages/core";
   @import "@virtari-packages/tokens";
   @import "@virtari-packages/surface-bordered";
   ```

3. Where a component's stylesheet is imported by hand, add those of the parts it uses. `DataTable`, for example, needs `@virtari-packages/react-pagination/styles`.

## Older package versions

Apply these as well when the project was on a version before the one in the first column.

| Version | Change | Do |
| --- | --- | --- |
| `react-data-table` 0.3 | the pagination parts left the package | `<DataTable.Pagination.Default …>` becomes `<DataTable.Pagination …>`; single parts come from the pagination component |
| `primitives` 1.0 | element ids start with `vds-` instead of `radix-`, attributes with `data-vds-` instead of `data-radix-`, and variables follow | update selectors, tests and snapshots |
| `primitives` 1.0 | components do not share a context with `@radix-ui/*` any more | replace a Radix part placed inside a Virtari one with Virtari's own |
| `react-input` 1.0 | `size` is the size of the control, no longer the HTML attribute; `inputSize` still works and is deprecated | rename `inputSize` to `size` |
| `react-color-picker` 1.0 | its own variables start with `--color-picker-` | rename the overrides |
| `react-table` 2.0 | rows are one step denser | check the tables |
| `react-dialog` 2.0 | dialogs render at the size they declare instead of shrinking to 320px | check the size of each dialog |
