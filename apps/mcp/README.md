# Virtari MCP

Read-only access to the same generated knowledge used by Virtari skills and documentation, for three areas: React, React Native and the Virtari design file. It also runs the design-rule check on code passed as text. The server runs locally over stdio on Node.js 20 or later. It never opens client-supplied paths or URLs and does not read or modify the project.

## Build and connect

From the repository root:

```sh
pnpm install
pnpm build
pnpm ai:build
pnpm mcp:build
pnpm mcp:test
```

Add the following server definition to an MCP host that supports launching local stdio processes. Replace the path with the absolute path of your checkout. The containing configuration key may differ between hosts.

```json
{
  "mcpServers": {
    "virtari": {
      "command": "node",
      "args": ["/absolute/path/virtari-design-system/apps/mcp/dist/server.mjs"]
    }
  }
}
```

On Windows a forward-slash path such as `C:/work/virtari-design-system/apps/mcp/dist/server.mjs` is valid. If the host cannot find Node, use its absolute executable path for `command`. Launch the executable directly; package-manager progress output must not enter MCP stdout.

The build copies `catalog.json` into `dist/data` and writes `sources.json` beside it from the repository files the catalog names, verifying each digest. Sources that a package build generates, such as the flags, must exist: run `pnpm build` before `pnpm mcp:build` in a fresh checkout. Runtime loading is relative to the executable, so the host's working directory does not matter. It does not read the checkout's current source; rebuild after regenerating knowledge. The package includes `dist` and runtime dependencies when installed from a locally packed archive; copying `dist` alone does not install SDK dependencies. The package is private and has not been published.

## Tools

| Tool | Purpose | Bounds |
| --- | --- | --- |
| `get_started` | Call first. Returns, for `react`, `react-native` or `design-file`, the working method, the rules with their IDs, the check that must pass, the other skills, the packages and the five surface modes. | One area per call. |
| `list_records` | Search `packages`, `sections`, `tokens`, `utilities`, `examples`, `sources`, `rules`, `modes`, `motion`, `icons`, `charts` or `skills`. Results contain summaries and resource URIs. | `limit` 1–50, default 20; nonnegative integer `offset`. |
| `get_record` | Read the complete record for an exact collection and ID. | One record per call. |
| `read_source` | Read source text by an allowlisted source ID. | `length` 1–32000, default 12000; nonnegative integer `offset`. |
| `check_code` | Run the design-rule check on code passed as text. `platform: "react"` (default) runs the `virtari check` rules on CSS, JSX and markup; `platform: "react-native"` runs the Virtari Native rules. Returns `ok`, each finding with file, line, column, rule, message and fix, and `syntaxErrors`: a script or stylesheet that does not parse makes `ok` false, because the rules cannot judge it. Markup is not parsed. | 1–20 files, 200000 characters each. |

`query` uses case-insensitive AND matching over record metadata; it does not search example bodies, skill bodies or source text. Records whose ID or name equals the query come first, then those that start with it, so `arrow left` on `icons` begins with `IconArrowLeft`. `platform` keeps the records of `react`, `react-native`, `design-file` or `web`: packages and chart components by their platform, rules and skills by their area, and every other record by where its source lives, the packages it shows and the platforms it describes. Shared CSS under `packages/` counts for `web` and `react`. A record that names no platform (every icon, a few documents) is kept, and the answer's `note` says so; `note` also says which platforms a collection has when nothing matched, for example tokens for `react-native`, which exist only as CSS. `category` matches the exact category on packages, tokens and utilities. `packageId` selects the package itself, its source files, related examples, and records whose source belongs to that package. Unknown package IDs return an error. Omit filters to enumerate the entire collection. The catalog summary resource lists available categories.

Listing responses return `total`, `offset`, `limit`, `nextOffset` and `items`, and `note` when a platform filter needs explaining. Source responses return `total`, `offset`, actual `length`, `nextOffset`, `sha256` and `text`. Continue with `nextOffset` until it is `null`; no unseen page is treated as complete. Source positions count **UTF-16 code units in LF-normalized text**, matching JavaScript string slicing, not bytes or line numbers. Concatenate chunks before processing text; a chunk boundary can split a Unicode surrogate pair.

Successful tools include both `structuredContent` and the same JSON serialized in a text block. Invalid arguments, unknown IDs and attempted arbitrary paths fail explicitly. Tools advertise read-only, idempotent, closed-world annotations, and the implementation enforces the allowlist independently of those hints.

Example lookup sequence:

```json
{"name":"list_records","arguments":{"collection":"packages","query":"input"}}
{"name":"get_record","arguments":{"collection":"packages","id":"react-input"}}
{"name":"list_records","arguments":{"collection":"examples","packageId":"react-input","limit":10}}
{"name":"read_source","arguments":{"id":"packages/react-input/src/index.ts","offset":0,"length":12000}}
```

What each new collection answers:

| Collection | Holds | Example |
| --- | --- | --- |
| `rules` | every checked rule: what fails, the fix, and what checks it | `{"collection":"rules","platform":"design-file"}` |
| `modes` | the five surface modes: what separates surfaces, when to use each, how to switch it in React and React Native | `{"collection":"modes"}` |
| `motion` | durations, easings, springs, transitions and press feedback, with what each is for and its reduced-motion value | `{"collection":"motion","query":"spring"}` |
| `icons` | every exported icon by component name, style and keywords | `{"collection":"icons","query":"arrow left"}` |
| `charts` | chart color roles and, once a chart package exists, its components | `{"collection":"charts"}` |
| `skills` | every skill; `get_record` returns the full instructions in `body` | `{"collection":"skills","platform":"react-native"}` |

`check_code` uses the checker file of the CLI and an inventory rebuilt from the snapshot's stylesheets, so it accepts exactly the token and utility names of this version. For React Native it uses `native/scripts/virtari-native-check.mjs` with the snapshot's native token source. That checker reads files, so the server writes the passed text to a private temporary directory and removes it before answering; nothing in the project is read or changed. A snapshot built without the `native/` workspace has no React Native checker, and `check_code` then answers `platform: "react-native"` with an error that says so. The check cannot see contrast, overflow or the choice of a role; the skills say what to look at.

Use `sourceIds` and `exampleIds` from returned records. Example sections may depend on imports, state, page helpers or documentation wrappers; inspect the original page before adapting them. Tokens retain selector and conditional scope; their values are CSS source expressions rather than asserted computed pixels.

## Resources and prompts

- `virtari://catalog`: counts, categories, bounds and reading workflow.
- `virtari://record/{collection}/{id}`: one complete record.
- `virtari://source/{id}/{offset}/{length}`: a bounded source chunk.
- `virtari://skill/{id}`: the instructions of one skill as Markdown.

Encode each ID with `encodeURIComponent` when placing it into a resource URI. For example: `virtari://source/packages%2Freact-input%2Fsrc%2Findex.ts/0/12000`. Resources are static snapshot reads; resource subscriptions are not implemented or advertised.

Optional prompts `virtari_build` and `virtari_review` require `task` and accept an exact `packageId` and a `platform` (`react` or `react-native`); `virtari_design_file` requires `task`. They guide the host to the same catalog contracts; they do not execute code or grant action permission. All essential information is available through tools when a host does not expose resources or prompts.

## Compatibility and validation

The pinned official SDK v2 serves modern MCP `2026-07-28` discovery and legacy `initialize` connections through `serveStdio(..., { legacy: 'serve' })`. Tests use the official client of the same SDK release (pinned in `package.json`) both with the modern revision pinned and in default legacy mode, launch a real subprocess from a different working directory, and exercise discovery, schemas, pagination over every collection, filtered lookup by platform in every collection, source reconstruction, the start tool, the code check with failing and passing input, invalid inputs, encoded resources and prompt validation. This proves these transport/protocol paths, not every commercial host's setup UI or every model's output quality.

This is a local stdio server. A cloud-only host that cannot launch it needs a separately deployed remote transport; the documentation site's URL is not an MCP endpoint. See the repository's [AI standards](../../docs/ai-standards.md) for dated official sources and the [knowledge contract](../../ai/contract.md) for catalog semantics.

The build validates source SHA-256 values before copying the snapshot; startup validates them again. stdout is reserved for MCP protocol messages. Diagnostics from unrecoverable startup failures go to stderr. `SIGINT` and `SIGTERM` close the SDK transport.
