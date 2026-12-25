# How a document looks

One table for every editor of Virtari: `react-editor`, `react-yoopta-editor`, `native-editor`, `native-editor-rich` and `RichText`. The engines differ; the look does not. A value here is a token, and a size in px on the web is the same number in points on a device.

`node scripts/editor-look.mjs` measures it: it draws `editor-documents/native/full.json` in every editor in Chromium, while editing and while reading, and compares block by block and mark by mark what the browser computed. A difference that cannot be removed is listed in `scripts/editor-look/known.json` with its reason; any other fails the run.

## Rules

1. Reading and editing look the same. An editor adds tools around the text while editing (a grip, a field for a caption), never another measure.
2. Text is `text` on the surface the editor stands on. A block takes a fill only where the table gives one. Fills and inks are token roles, so every block follows light, dark and the surface style.
3. Everything is logical: start and end, never left and right. Code is the exception: it reads left to right in every language, and its label stands where the page starts.
4. A stored color is a key (`yellow`, `red`), drawn with the role in the table. A stored hex color is drawn as it is.
5. When this table changes, change the tokens of each editor (`Editor.tokens.css`, `YooptaEditor.tokens.css`, `Editor.tokens.ts`, `RichEditor.tokens.ts`) in the same change and run the script.

## Text

| Block | Size | Weight | Line height | Color |
| --- | --- | --- | --- | --- |
| Paragraph, list item, quote, callout, toggle content | `text-base` 16 | normal | `leading-relaxed` 26 | `text` |
| Heading 1 | `text-3xl` 30 | bold | `leading-tight` | `text` |
| Heading 2 | `text-2xl` 24 | bold | `leading-tight` | `text` |
| Heading 3 | `text-xl` 20 | bold | `leading-tight` | `text` |
| Heading 4 | `text-lg` 18 | bold | `leading-snug` | `text` |
| Heading 5 | `text-base` 16 | bold | `leading-snug` | `text` |
| Heading 6 | `text-sm` 14 | bold | `leading-snug` | `text-muted` |
| Toggle title | `text-base` | medium | `leading-relaxed` | `text` |
| Caption, table cell, file name | `text-sm` 14 | normal (file name medium) | `leading-normal` 21 | caption `text-muted`, else `text` |
| Code block | `text-sm`, `font-mono` | normal | 1.6 | `text` |

The typeface is `font-sans` (Geist; Vazirmatn for Persian). No tracking. Headings are all bold so that a level is read from its size alone; level 6 is the size of small text, so it is muted to stay below level 5. Body lines are `leading-relaxed` because a document is read, not scanned.

## Space above a block

The first rule that fits:

| Case | Space |
| --- | --- |
| First block | 0 |
| A list item after a list item, of any kind | `space-1` 4 |
| After a heading | `space-2` 8 |
| Heading 1 or 2 | `space-6` 24 |
| Heading 3 | `space-5` 20 |
| Heading 4 to 6 | `space-4` 16 |
| The block or the one before is a box: callout, code, table, picture, video, page, file, formula, contents, tabs, steps, carousel, card | `space-4` 16 |
| Anything else | `space-3` 12 |

What a toggle holds follows the same rules. A level of indent is `space-6` (24).

## Lists

| Part | Measure |
| --- | --- |
| Marker column | `space-6` 24; the text of every list starts at (level + 1) × 24 |
| Bullet | 6px, `text-muted`: disc, ring (1.5px line), square (radius 1), then again by level |
| Number | `1.` then `a.` then `i.`, then again by level; `text-muted`, tabular, at the end of the column with `space-1-5` before the text |
| Checkbox | 16 (`space-4`), 1px `border-strong`, `radius-xs`; checked: `primary-solid` fill and line, a 12px check of stroke 3 in `on-solid` |
| Checked item | `text-muted`, struck through |

## Blocks

| Block | Measure |
| --- | --- |
| Quote | 3px `border-strong` bar at the start, `space-3` to the text, no fill, upright, `text-muted` |
| Callout | padding `space-3`, 1px `border-{tone}`, fill `{tone}-bg-subtle`, `radius-editor-block`; an 18px sign in `{tone}-text` in the marker column: info `info-circle`, tip (success) `bulb`, warning `alert-triangle`, danger `alert-octagon`, neutral `note` with `border`, `bg-subtle`, `text-muted` |
| Toggle | 18px `chevron-right` in `text-muted` in the marker column, turned down when open; content one marker column in |
| Group of toggles | one frame: 1px `border`, `radius-editor-block`, a line between rows; a row has padding `space-2-5` by `space-3` |
| Code block | the Code component, size `md`: padding `space-3` by `space-4`, fill `surface-container`, 1px `border-subtle`, `radius-editor-block`; the language in a band 40 tall: `text-xs`, medium, `text-muted`, on 4% of `text`, a line below |
| Syntax | keyword `primary-text`; string `success-text`; number, constant `warning-text`; comment, operator, punctuation `text-muted`; function, property `info-text`; tag `danger-text`; type, variable `accent-text` |
| Divider | 1px `border` line in the middle of one body line |
| Table | 1px `border` lines, `radius-data-table`; cell padding `space-2-5` by `space-3`; header fill `bg-subtle`, semibold; a merged cell is one cell; a colored cell takes its stored fill |
| Picture, video | `radius-editor-block`, no line, `bg-muted` behind; small 50%, wide 75%, full 100%, centered; caption centered, `space-1-5` below |
| File, page card | padding `space-3`, gap `space-3`, 1px `border`, fill `bg-subtle`, `radius-editor-block`; icon tile of `size-sm` on `bg-muted`; name `text-sm` medium, size `text-xs` `text-muted` |
| Formula | padding `space-3`, fill `bg-subtle`, `radius-editor-block`, centered, mono `text-sm` where it is not typeset |
| Contents | fill `bg-subtle`, `radius-editor-block`; a row per heading, one step in per level |
| Tabs | Tabs, `underline`, size `sm`; `space-3` to the panel |
| Steps | a `size-2xs` dot on `primary-bg` with the number in `primary-text`, `text-sm` semibold; a 1px `border` line to the next; title `text-base` semibold `leading-snug`; `space-4` between steps |
| Carousel | one slide at a time; a picture as above, `space-2` to its words |

## Marks

| Mark | Measure |
| --- | --- |
| Bold, italic, underline, strike | weight bold; italic; one line under; one line through |
| Inline code | `font-mono` at the size of the line, fill `bg-muted`, `text`, no padding, square |
| Link | `text-link`, underlined |
| Highlight | fill `{color}-bg-hover`, yellow (`warning-bg-hover`) when no color is named; square, no padding |
| Text color | gray `text-muted`, red `danger-text`, yellow `warning-text`, green `success-text`, blue `info-text`, accent `accent-text`, primary `primary-text` |
| Mention | `primary-text` on `primary-bg`, no padding |
| Comment | fill `warning-bg` |
| Subscript, superscript | three quarters of the size, lowered or raised, without making the line taller |
| Placeholder | `text-placeholder` |
| Selection | `primary-solid` at 30% |
| Focus | 2px `ring` |

A mark never has padding or a radius: a fill that is exactly as wide as its letters keeps the caret where the letter is, in every engine.

## Around the text

The frame, the bars and the menus are Virtari controls and take their roles and radii from the theme, so they follow light, dark and the surface style like any other control. A phone shows the bar on the keyboard and a desktop above the text. The inset of the text inside the frame belongs to the frame, not to this table: `react-editor` keeps a gutter for its block handle. The order of the tools in the bar is each editor's own for now; the script does not measure the bars.

## What differs, and why

Kept in `scripts/editor-look/known.json`, which the script prints with a count. In short:

- `react-editor` draws a file, a formula, contents, tabs, steps and a carousel as the others do, but cannot edit them; it keeps them as they came. A type it does not know is a card.
- `native-editor-rich` and `RichText` draw with an engine that takes a few values only: no distance between blocks, no line height for headings, no indent, no table, callout or toggle. They are for comments and messages.
- A formula is typeset in Yoopta only; the others show its source.
- A mention in Yoopta carries no marks, and what a closed toggle holds beyond one paragraph follows the toggle as blocks, so it stays visible.
- The native Code component rounds its line height (22 for 22.4), and control sizes are 8px smaller for a mouse than for a finger.
- While typing in a browser, `native-editor` draws marks without changing the width of letters. On a device it draws them as above.
