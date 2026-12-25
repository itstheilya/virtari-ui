---
name: virtari-native-file-upload
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-file-upload in a React Native or Expo app. File picking with limits, validation messages and a list with thumbnails, progress, retry and remove."
---

# @virtari-packages/native-file-upload

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-file-upload`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-file-upload`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-file-upload`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose FileUpload.Root, Trigger, Errors and List. List without children draws a full row for every file. Map the files to FileUpload.Item to pass progress, status, error, onRetry and onRemove.
- files, defaultFiles and onFilesChange hold UploadFile objects: { uri, name, type, size }. Send the uri with your upload client. On web, file holds the browser File.
- The app uploads. Give the measured progress from 0 to 100, set status="success" when the server confirms, and error with a sentence when it fails. onRetry adds a retry button to a failed item. Cancel the request in onRemove.
- accept takes the web's MIME-to-extension map, a list of MIME types, or a comma-separated string. Add extensions, because some providers do not report a type.
- Files are checked after picking. Those that fit are kept, and FileUpload.Errors shows one reason for each of the others. onReject gives you the same list.
- pick replaces the document picker, for a photo library or camera. Return UploadFile objects, or null when cancelled.
- FileUpload.Input is one form row that stands alone and shows its own errors. It takes its name from the surrounding field or accessibilityLabel.
- Item exposes Name, Size, Status, Progress, Retry and Remove for a custom row.
- FileUpload.List lays the files out in columns once it is wide: as many as fit with at least minColumnWidth (default 320) each, up to columns (default 3). It goes by its own width. columns={1} keeps one column.
- Adding and removing a file, and the end of an upload, are announced on iOS and Android. FileUpload.Errors is a live region that stays mounted.
- In liquid glass FileUploadInput is clear glass like the other fields.

## Known limits and mistakes to avoid

- There is no Dropzone. Phones have no drag and drop from other apps to rely on, so Trigger is the way in.
- Nothing is uploaded by this package.
- Picked files are copies in the app's cache. Upload them before the system clears it, and store the server's address rather than the uri.
- A file is identified by its uri. Picking the same uri twice adds it once.
- A provider may leave out the size. Such a file passes the size limits, so check again on the server.
- The success and error states need status or error. Progress at 100 alone goes back to showing the size.
- In columns, a removed file closes its own cell before the others move up. Custom children of List must be FileUpload.Item for the columns to apply.

Related package IDs: `native-button`, `native-icons`, `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
