## packages/tokens/src/radii/primitives.css

```css
@layer tokens {
  :root {
    /*
     * ── Primitive Radius Scale ──
     * Raw values. Components should not consume these directly —
     * use the t-shirt scale in modes.css or a component token
     * from components.css instead.
     */
    /* `0px`, not `0`. A unitless zero is a <number>, and <number> is not
     * a <length> — so `calc(var(--vds-radius-0) - 1px)` is invalid at
     * computed-value time and the whole declaration is dropped. That
     * matters because radius arithmetic is exactly what nesting.css does
     * to keep concentric corners aligned, and sharp mode maps
     * --vds-radius-xs onto this token. Keep the unit. */
    --vds-radius-0: 0px;
    --vds-radius-1: 0.125rem;  /* 2px */
    --vds-radius-2: 0.25rem;   /* 4px */
    --vds-radius-3: 0.375rem;  /* 6px */
    --vds-radius-4: 0.5rem;    /* 8px */
    --vds-radius-5: 0.75rem;   /* 12px */
    --vds-radius-6: 1rem;      /* 16px */
    --vds-radius-7: 1.5rem;    /* 24px */
    --vds-radius-full: 9999px;
  }
}

```

## packages/tokens/src/radii/modes.css

```css
@layer tokens {
  /* T-shirt semantic scale */
  :root,
  [data-radius="soft"] {
    --vds-radius-xs:   var(--vds-radius-2);  /* 4px  */
    --vds-radius-sm:   var(--vds-radius-4);  /* 8px: compact actions */
    --vds-radius-md:   var(--vds-radius-5);  /* 12px: fields */
    --vds-radius-lg:   1.25rem;             /* 20px: contained groups */
    --vds-radius-xl:   1.75rem;             /* 28px: dialogs and sheets */
    --vds-radius-2xl:  2rem;                /* 32px: large surfaces */


  }

  /* Resolve aliases at every mode boundary, including nested themes. */
  :root,
  [data-radius] {
    --vds-radius-element: var(--vds-radius-sm);
    --vds-radius-surface: var(--vds-radius-lg);
    --vds-radius-badge: var(--vds-radius-full);
  }

  /* ── Mode: Sharp ── */
  [data-radius="sharp"] {
    --vds-radius-xs:  var(--vds-radius-0);
    --vds-radius-sm:  var(--vds-radius-1);
    --vds-radius-md:  var(--vds-radius-1);
    --vds-radius-lg:  var(--vds-radius-2);
    --vds-radius-xl:  var(--vds-radius-2);
    --vds-radius-2xl: var(--vds-radius-3);
  }

  /* ── Mode: Soft (default — same as :root) ── */

  /* ── Mode: Round ── */
  [data-radius="round"] {
    --vds-radius-xs:  var(--vds-radius-3);
    --vds-radius-sm:  var(--vds-radius-4);
    --vds-radius-md:  var(--vds-radius-6);
    --vds-radius-lg:  var(--vds-radius-7);
    --vds-radius-xl:  2rem;
    --vds-radius-2xl: 2.5rem;
  }

  /* ── Mode: Pill ── */
  [data-radius="pill"] {
    --vds-radius-xs:  var(--vds-radius-4);
    --vds-radius-sm:  var(--vds-radius-5);
    --vds-radius-md:  var(--vds-radius-6);
    --vds-radius-lg:  var(--vds-radius-7);
    --vds-radius-xl:  2rem;
    --vds-radius-2xl: 2.5rem;
  }
}

```

## packages/tokens/src/radii/components.css

```css
@layer tokens {
  :root,
  [data-radius] {
    /*
     * ── Per-component radius tokens (caps) ──
     * Only components that break under certain modes get a dedicated token.
     * Pattern: min(<what the mode wants>, <this component's breaking point>).
     * min() lets global modes shrink the value (sharp) but never exceed the cap,
     * so round mode can't turn a checkbox into a radio or bloat a dialog.
     *
     * Components NOT listed here keep using the generic t-shirt scale
     * or the element/surface/badge aliases — intentional.
     */

    /* Checkbox — finite mode role, with a further size-relative cap in the
     * component so even its smallest size remains distinct from a radio. */
    --vds-radius-checkbox: min(var(--vds-radius-element), var(--vds-radius-4));

    /* Checkbox card — follow card radius family (xl cap) so card-style
     * selections match sibling surfaces like Card / Alert / Toast. */
    --vds-radius-checkbox-card: var(--vds-radius-card);

    /* Multiline fields share the finite radius of other input shells. */
    --vds-radius-textarea: var(--vds-radius-control);

    /* Keycaps remain compact rectangles, distinct from action capsules. */
    --vds-radius-kbd: min(var(--vds-radius-xs), var(--vds-radius-3));

    /* Default control shell/action aliases. Inputs and fields stay on the
     * finite control radius; both switch to full in round and pill mode
     * below. */
    --vds-radius-control: var(--vds-radius-md);
    --vds-radius-input: var(--vds-radius-control);
    --vds-radius-control-action: min(var(--vds-radius-control), var(--vds-radius-4));
    --vds-radius-button: var(--vds-radius-lg);
    --vds-radius-button-group: var(--vds-radius-button);
    --vds-radius-action: var(--vds-radius-control-action);
    --vds-radius-copy-button: var(--vds-radius-action);
    --vds-radius-toggle: var(--vds-radius-button);
    --vds-radius-pagination-button: var(--vds-radius-button);
    --vds-radius-tabs-trigger: var(--vds-radius-button);
    --vds-radius-tabs-boxed: min(var(--vds-radius-control), var(--vds-radius-4));
    --vds-radius-toast-action: var(--vds-radius-button);

    /* Chip — follow Badge: pill in every mode.
     * Kept as a separate alias so future themes can diverge chip from badge. */
    --vds-radius-chip: var(--vds-radius-badge);

    /* List panels share the surface family; tooltips stay compact. */
    --vds-radius-select-content: var(--vds-radius-surface);
    --vds-radius-tooltip:        min(var(--vds-radius-element), var(--vds-radius-4));

    /* Command/list panels and code surfaces. */
    --vds-radius-command: min(var(--vds-radius-surface), var(--vds-radius-xl));
    --vds-radius-code: min(var(--vds-radius-md), var(--vds-radius-lg));
    --vds-radius-code-inline: min(var(--vds-radius-control), var(--vds-radius-4));

    /* Color picker. The shell behaves like a small surface, nested panels like
     * code blocks, and compact fields like controls. */
    --vds-radius-color-picker: var(--vds-radius-card);
    --vds-radius-color-picker-field: var(--vds-radius-control);
    --vds-radius-color-picker-swatch: var(--vds-radius-xs);

    /* Date/time picker. Content surfaces follow popover/card shaping. */
    --vds-radius-date-field: var(--vds-radius-input);
    --vds-radius-date-segment: var(--vds-radius-control-action);
    --vds-radius-date-trigger: var(--vds-radius-control-action);
    --vds-radius-date-cell: min(var(--vds-radius-control), var(--vds-radius-4));
    --vds-radius-date-content: min(var(--vds-radius-surface), var(--vds-radius-xl));
    --vds-radius-time-picker-surface: var(--vds-radius-date-content);
    --vds-radius-time-picker-inner: var(--vds-radius-input);

    /* Bottom navigation surface. */
    --vds-radius-bottom-nav: var(--vds-radius-card);

    /* Alert banners use the compact field family. */
    --vds-radius-alert: min(var(--vds-radius-md), var(--vds-radius-xl));

    /* Cards/toasts follow surfaces; modal panels use the larger sheet role. */
    --vds-radius-card:         min(var(--vds-radius-surface), var(--vds-radius-xl));
    --vds-radius-dialog:       var(--vds-radius-xl);
    --vds-radius-alert-dialog: var(--vds-radius-xl);
    --vds-radius-drawer:       var(--vds-radius-xl);
    --vds-radius-toast:        min(var(--vds-radius-surface), var(--vds-radius-xl));

    /* Data table — cap at primitive-4 (8px). The inner <table> cells can't round,
     * so the outer container radius is purely decorative. Anything above 8px
     * creates visible wedges where the sticky-header divider and scrollbar
     * meet the rounded corners. Must use a primitive cap. */
    --vds-radius-data-table: min(var(--vds-radius-surface), var(--vds-radius-4));

    /* Radio card — follow card radius family (xl cap) so card-style
     * selections match sibling surfaces and the checkbox card. */
    --vds-radius-radio-card: var(--vds-radius-card);
    --vds-radius-radio-card-icon: var(--vds-radius-control-action);

    /* Segmented tracks belong to the field family. Their inset indicators
     * subtract the track border and padding; they do not repeat this radius. */
    --vds-radius-segmented: var(--vds-radius-control);

    /* Nav item — at most 12px here; round and pill make a one-line item a
     * capsule below.
     * data-variant="pill" on <Nav> still overrides to --vds-radius-full explicitly. */
    --vds-radius-nav-item: min(var(--vds-radius-element), var(--vds-radius-5));
    --vds-radius-breadcrumb-item: var(--vds-radius-nav-item);
    --vds-radius-tree-item: var(--vds-radius-nav-item);

    /* Editor families. Rich text surfaces need their own caps because they
     * contain many nested controls that would otherwise inherit the raw scale. */
    --vds-radius-editor-block: var(--vds-radius-code);
    --vds-radius-editor-surface: var(--vds-radius-card);
    --vds-radius-editor-popover: var(--vds-radius-card);
    --vds-radius-editor-control: var(--vds-radius-button);
    --vds-radius-editor-control-sm: var(--vds-radius-action);

    /* File upload. */
    --vds-radius-file-upload-dropzone: var(--vds-radius-card);
    --vds-radius-file-upload-preview: var(--vds-radius-control-action);
    --vds-radius-file-upload-remove: var(--vds-radius-action);

    /* Pill radio — always pill-shaped, mirroring badge/chip. */
    --vds-radius-pill-radio: var(--vds-radius-badge);

    /* Pill checkbox — mirrors pill-radio. */
    --vds-radius-pill-checkbox: var(--vds-radius-badge);

    /* Scrollbar thumb — cap via primitive so pill mode can't bloat the
     * thumb into a full circle. Thumbs are 8–10px thick; 9999px radius
     * makes them capsules/circles which reads as a UI glitch. The
     * primitive --vds-radius-3 (6px) is mode-invariant, while
     * --vds-radius-sm still lets sharp mode tighten to 2px. */
    --vds-radius-scrollbar-thumb: min(var(--vds-radius-sm), var(--vds-radius-3));
  }

  /* Round and pill: one-line parts are capsules. Rows that can hold two
   * lines stop at 24px, still a capsule up to 48px high. */
  [data-radius="round"],
  [data-radius="pill"] {
    --vds-radius-input: var(--vds-radius-full);
    --vds-radius-date-field: var(--vds-radius-full);
    --vds-radius-date-segment: var(--vds-radius-full);
    --vds-radius-date-trigger: var(--vds-radius-full);
    --vds-radius-date-cell: var(--vds-radius-full);
    --vds-radius-color-picker-field: var(--vds-radius-full);
    --vds-radius-color-picker-swatch: var(--vds-radius-full);
    --vds-radius-button: var(--vds-radius-full);
    --vds-radius-button-group: var(--vds-radius-full);
    --vds-radius-action: var(--vds-radius-full);
    --vds-radius-copy-button: var(--vds-radius-full);
    --vds-radius-toggle: var(--vds-radius-full);
    --vds-radius-pagination-button: var(--vds-radius-full);
    --vds-radius-segmented: var(--vds-radius-full);
    --vds-radius-tabs-trigger: var(--vds-radius-full);
    --vds-radius-toast-action: var(--vds-radius-full);
    --vds-radius-nav-item: var(--vds-radius-7);
    --vds-radius-bottom-nav: var(--vds-radius-full);
    --vds-radius-tabs-boxed: var(--vds-radius-5);
    --vds-radius-tooltip: var(--vds-radius-5);
  }
}

```

## packages/tokens/src/radii/nesting.css

```css
/* Radius nesting (the concentricity channel) */

@property --vds-radius-host-r {
  syntax: "<length>";
  inherits: true;
  initial-value: 0px;
}

@property --vds-radius-host-b {
  syntax: "<length>";
  inherits: true;
  initial-value: 0px;
}

@property --vds-radius-host-p {
  syntax: "<length>";
  inherits: true;
  initial-value: 0px;
}

/* The two public outputs. `inherits: false` is what confines them to one
 * level — see "Why exactly one level" above. */
@property --vds-radius-inset {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

@property --vds-radius-flush {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

/* The roundest corner a part with several lines may have inside the nearest
 * surface: a card, an option, a code block. It passes through wrappers without
 * a corner. Fields and one-line controls keep their own role. */
@property --vds-radius-fit {
  syntax: "<length>";
  inherits: true;
  initial-value: 9999px;
}

@layer tokens {
  /*
   * `max(0px, …)` clamps the subtraction. A host rounder than it is deep
   * (a pill-mode control, or any surface whose padding exceeds its
   * radius) would otherwise hand its children a negative length, which is
   * invalid for border-radius. Square is the right floor: once the outer
   * arc has been fully consumed there is nothing left for the inner one
   * to follow.
   */
  [data-radius-host] > * {
    --vds-radius-flush: max(
      0px,
      var(--vds-radius-host-r) - var(--vds-radius-host-b)
    );
    --vds-radius-inset: max(
      0px,
      var(--vds-radius-host-r) - var(--vds-radius-host-b) -
        var(--vds-radius-host-p)
    );
    --vds-radius-fit: max(
      var(--vds-radius-xs),
      var(--vds-radius-host-r) - var(--vds-radius-host-b) -
        var(--vds-radius-host-p)
    );
  }
}

```

## docs/radius-audit.md

Read [radius-audit.md](../../virtari-design-system/references/radius-audit.md). It is kept once, in the `virtari-design-system` skill.

## docs/design-rules.md

````md
# Virtari design rules

These are the rules for building interface with Virtari, written so that a person or an AI coding agent can follow them without judgment calls. Each rule that a program can verify has an ID, and `virtari check` fails when it is broken. The rule table in this file and the checker are kept identical by `packages/cli/tests/check.test.mjs`, which also fails if this file names a token or utility that does not exist.

## The loop

1. **Discover.** Read `virtari.json`, look in its `target` for the component, then run `virtari list`. If the component exists, install it with `virtari add <item>` and use it.
2. **Compose.** If no component fits, build from the layout primitives and existing components, using the recipes and lookup tables below. Never estimate a value.
3. **Check.** Run `virtari check`. Fix every finding. Do not report the work as done while it fails.
4. **Look.** Open the page at 375, 768 and 1280px, in light and dark, and in RTL. Nothing may overlap, clip or scroll sideways. If you cannot render the page, say so in your report and list what was not looked at; do not claim it was checked.

Work is done only when step 3 exits 0 and step 4 has been carried out or reported as not done.

## Setup facts

- In a project with `virtari.json`, import components from the local target: `import { Button } from "<target>/components/button"`, for example `src/virtari/components/button`. Never import `@virtari-packages/*` there.
- Import `<target>/styles/index.css` once at the application entry. It loads core and tokens only.
- The `vds-u-*` utilities are a separate stylesheet. After `virtari add virtari-utilities`, import `<target>/styles/utilities/index.css` once at the entry as well, or the classes do nothing.
- Layout primitives come from `<target>/components/layout`: `Main`, `Section`, `Container`, `Stack`, `Cluster`, `Row`, `Col`, `Grid`, `Center`, and a two-pane split also named `Sidebar`. The application sidebar is a different component in `<target>/components/sidebar`.
- For a component's props, read its `.tsx` file in the target. It is short and authoritative.

## Recipes

| Need | Build it with |
| --- | --- |
| Page header (title and actions) | `Cluster justify="between"` holding a `Heading` and the action `Button`s. `Header` is the application bar, not a page header. |
| N equal columns that become one column on phones | `Row gap="md"` with `Col span={12} spanMd={6} spanLg={4}` (twelve-column spans). `Row cols` alone is not responsive. |
| Cards that wrap by available width | `Grid gap="md" minItemWidth` (default 16rem per card). |
| Form | `Fieldset` or `Form` around the fields. They own field spacing, label spacing and helper text spacing. |
| Row of filters or buttons | `Cluster gap="sm"`. It wraps when it runs out of room. |
| Corner badge or "Most popular" marker on a card | A `Badge` at the end of a `Cluster justify="between"` in the card header. Not an absolutely positioned ribbon. |
| Stat with trend | `Text tone="success"` or `tone="danger"` plus an icon. Color follows good or bad, not up or down, and the icon or sign carries the meaning without color. |
| Highlighted card | `border-color: var(--vds-color-border-primary-strong)`. Not a shadow and not a tinted fill. |
| Application shell | `Sidebar` (from `components/sidebar`), `Header` and `Main`. The sidebar has no breakpoint of its own: below 768px hide it and offer the same navigation in a `Drawer`. |
| Crash, not found, no access, offline, maintenance | `ErrorPage`, by "Error pages" below. Not an `EmptyState` or an `Alert` at the top of an empty page. |
| Table with no rows | Replace the table with `EmptyState`; do not render an empty table. |
| Text over an image | A scrim (`--vds-color-scrim`) with `--vds-color-on-solid` ink. |

## Lookup tables

### Spacing: pick by relationship, not by eye

| The two things are | Distance | Token |
| --- | --- | --- |
| Icon and its label, compact | 4px | `--vds-gap-icon-compact` |
| Title and its description, label and its helper text | 6px | `--vds-label-gap` |
| Icon and its label, a row of chips, a button pair | 8px | `--vds-cluster-gap`, `--vds-gap-icon` |
| Closely related siblings: list rows, a tight group | 12px | `--vds-stack-gap`, `--vds-gap-related` |
| Form fields, cards in a grid, header and body and footer of one surface, separate groups | 16px | `--vds-slot-gap`, `--vds-gap-group` |
| Your own surface's edge to its content; sections inside a panel; large cards in a grid | 24px | `--vds-surface-padding-inline`, `--vds-surface-padding-block`, `--vds-gap-section` |
| Page bands | 32px and up | `--vds-section-gap`, `--vds-section-padding-block` |

### Page spacing: columns, sections and blocks

A page has four distances and no others. The two widest follow the window by themselves, so they need no media query.

| Between | Distance | Token |
| --- | --- | --- |
| A heading and the sentence under it | 8px | `--vds-page-gap-heading` |
| The blocks of one section: the heading group, an example, a table, a paragraph | 24px | `--vds-page-gap-block` |
| Two sections of a page, and the last section and what ends the page | 64 to 80px | `--vds-page-gap-section` |
| The columns of a page: navigation, content, page contents | 24 to 64px | `--vds-page-gap-column` |

Three more belong to the page as a whole: `--vds-page-gap-part` (40px) from the page title to the first thing under it, `--vds-page-padding-start` (32 to 56px) above the title, and `--vds-page-padding-end` (96px) after the last part.

```css
.page { display: grid; grid-template-columns: var(--vds-sidebar-width-md) minmax(0, 1fr); gap: var(--vds-page-gap-column); }
.page__content { display: grid; gap: var(--vds-page-gap-section); }
.page__section { display: grid; gap: var(--vds-page-gap-block); }
.page__heading { display: grid; gap: var(--vds-page-gap-heading); }
```

- The order never turns around: heading, then block, then part, then section. A section that sits closer to its neighbor than its own blocks do is wrong.
- Each distance is the `gap` of the parent. A heading, an example or a section never carries a margin of its own.
- A column that has no room goes away or moves into a `Drawer`; the gap is not squeezed to keep it.
- Inside a card, a dialog or a form these tokens are not used. The table above covers those.

### The gap prop

The `gap` prop means a different distance on each primitive. Use this table, not intuition:

| Prop value | `Stack` | `Grid` | `Cluster` | `Row` | `Section gap` |
| --- | --- | --- | --- | --- | --- |
| `xs` | 4 | 4 | 4 | 8 | 8 |
| `sm` | 8 | 8 | 8 | 12 | 16 |
| `md` | 16 (default) | 16 (default) | 12 (default) | 16 (default) | 24 |
| `lg` | 24 | 24 | 16 | 24 | 32 (default) |
| `xl` | 32 | 32 | 24 | 32 | 48 |
| `2xl` | | | | 48 | 64 |

Page-level spacing is set with props, never by hand:

| Prop | Values in px |
| --- | --- |
| `Container gutter`, `Section gutter` | xs 12, sm 16, md 24 (default), lg 32, xl 48 |
| `Section padding` (block) | xs 16, sm 32, md 48, lg 64 (default), xl 96, 2xl 128, 3xl 160 |
| `Container width`, `Section width` | xs 320, sm 640, md 768, lg 1024, xl 1280 (default), 2xl 1536, `prose` 65ch, `full` |

Rules that follow from the tables:

- A gap inside a group is always smaller than the gap between groups. If two gaps on a screen are equal, one of them is wrong.
- Spacing between siblings comes from `gap` on the parent. Children do not carry outer margins.
- `Card`, `Dialog`, `Drawer` and `Popover` pad their own header, body and footer, and `CardFooter` and `DialogFooter` space their own buttons (12px). Never add padding or a wrapper to match; never override it. The 24px surface padding role is for a surface you build yourself.
- There is no 12px `Stack` step. For 12px between stacked items use `gap: var(--vds-stack-gap)` in CSS, or `Row gap="sm"`.
- Control inner padding is `--vds-control-padding-inline` (12px, inputs) and `--vds-control-padding-inline-emphasis` (16px, buttons). Control height comes from `--vds-size-*`, never from padding.

### Size

| Need | Token or prop |
| --- | --- |
| Control height, default | `--vds-size-md` (36px). Every control renders `size="md"` when no size is given. |
| Control height, dense | `--vds-size-sm` (32px) |
| Control height, comfortable | `--vds-size-lg` (40px) |
| Control height, touch | `--vds-size-xl` (44px) or larger |
| Full control ramp | `--vds-size-2xs` 24, `-xs` 28, `-sm` 32, `-md` 36, `-lg` 40, `-xl` 44, `-2xl` 52, `-3xl` 64. Not every component supports every size. |
| Icon that stands alone, outside a control | `Icon size`: xs 12, sm 16, md 20 (default), lg 24, xl 32 |
| Icon beside text, in a control, a field, a heading or a label | nothing. The component sets it; see "Icons beside text" |
| Avatar | `Avatar size`: xs 24, sm 32, md 36 (default), lg 44, xl 52 |
| Popover, menu, dialog width; a fixed-width control such as a search field | `--vds-surface-width-xs` (320) to `--vds-surface-width-2xl` (1280) |
| Page content width | `Container width`, or `--vds-container-width-*` |
| Reading measure | `--vds-container-width-prose` |
| Sidebar | `--vds-sidebar-width-*`, `--vds-sidebar-rail-width` |

An interactive target is never smaller than 24px, and never smaller than 44px on a touch screen. Text is never smaller than `--vds-text-xs` (12px). On touch screens use `size="lg"` or larger for text inputs so their text is 16px and the browser does not zoom.

### Icons beside text

**Never give an icon beside text a size.** The text decides it, and the component that holds the text sets it. Write `<Button leftSection={<IconPlus />}>Create</Button>`, `<InputField leftSection={<IconSearch />} />` or `<Heading leftSection={<IconUsers />}>Team</Heading>`, with no `size`, `width`, `height`, class or style on the icon. A fixed `size={16}` stays 16px everywhere, looks lost beside 16px text, and is the most common reason a button, a field or a title looks wrong.

There is one icon size for each text size, whatever the component:

| Text | Icon | Token | `Button`, `Tabs`, `SegmentedControl` | `Heading` | `Text` |
| --- | --- | --- | --- | --- | --- |
| 12px | 16px | `--vds-icon-beside-xs` | `2xs`, `xs` |  | `1` |
| 14px | 20px | `--vds-icon-beside-sm` | `sm`, `md` | `1` | `2` |
| 16px | 22px | `--vds-icon-beside-base` | `lg`, `xl` | `2` | `3` |
| 18px | 24px | `--vds-icon-beside-lg` | `2xl` | `3` | `4` |
| 20px | 28px | `--vds-icon-beside-xl` | `3xl` | `4` | `5` |
| 24px | 32px | `--vds-icon-beside-2xl` |  | `5` | `6` |
| 30px | 36px | `--vds-icon-beside-3xl` |  | `6` | `7` |
| 36px | 44px | `--vds-icon-beside-4xl` |  | `7` | `8` |
| 48px | 56px | `--vds-icon-beside-5xl` |  | `8` | `9` |
| 60px | 68px | `--vds-icon-beside-6xl` |  | `9` |  |

- The table holds in every component that has an icon and a text: button, toggle, chip, navigation, input, date field, menu, command and select items, alert, toast, breadcrumb, tree, step, label and the title of a card, dialog or drawer. Find the row by the text size. An icon-only button has the icon of a button of the same size with text, so the two match side by side.
- An icon and a heading or a line of text are one component: `leftSection` or `rightSection` of `Heading` and `Text`. Do not put them side by side in a `Cluster`. The icon stays on the first line when the text wraps. In a `Label`, `CardTitle`, `DialogTitle`, `DrawerTitle`, `FieldsetLegend` or `AccordionTrigger`, write the icon before the words.
- A `Badge` and a `Kbd` are quieter: 12, 14, 14 and 16px for a badge in `xs`, `sm`, `md` and `lg`, and 14px in a key. Marks that belong to a component, such as a chevron, a separator, a check or a remove cross, are smaller too, and the component draws them.
- If an icon looks too small, the text or the control is too small: choose a larger `size` there, not on the icon.
- Only an icon that stands alone has a size: above the title of an empty state, in a feature tile, in a picture.
- For a component of your own, use the token of the row that has its text size, `--vds-gap-icon` between the two (`--vds-gap-icon-compact` at 12px), and `--vds-icon-beside-stroke` as the stroke width.

### Shape

| Thing | Token | Default mode |
| --- | --- | --- |
| Text field, select | `--vds-radius-input` | 12px |
| Text area, vertical group of fields | `--vds-radius-control` | 12px |
| Button, toggle, tab | `--vds-radius-button` | 20px |
| Card, panel, content group | `--vds-radius-card` | 20px |
| Dialog, drawer, sheet | `--vds-radius-dialog` | 28px |
| Badge, chip, avatar | `--vds-radius-badge`, `--vds-radius-full` | full |
| Checkbox, kbd, tooltip | `--vds-radius-checkbox`, `--vds-radius-kbd`, `--vds-radius-tooltip` | at most 8px |

The pixel values change with `data-radius` (`sharp`, `soft`, `round`, `pill`), which is why the token is used and never the number. In `round` and `pill` every one-line control is a full capsule: button, field, tab, segmented control, toggle, menu row, page number, calendar day. Text areas, cards, dialogs and other surfaces keep a finite corner (16 to 32px), and a checkbox stays a rounded square so that it is not taken for a radio.

### Radius hierarchy

A part inside a rounded container follows the container's curve. There is one formula:

`inner radius = outer radius - gap`, where the gap is the container's border plus its padding, and the result is never below zero.

| Case | Inner radius |
| --- | --- |
| The gap is smaller than the outer radius | outer radius minus the gap. A 24px panel with a 1px border and 4px of padding holds 19px rows. |
| The gap is as large as the outer radius, or larger | A part with several lines takes the smallest corner, `--vds-radius-xs`. It does not become square. |
| A card, an option card, a code block, a table or any other part with several lines | The formula sets the most as well as the least, in every radius mode. `round` does not make it a capsule. |
| A button that is used as a card, with a name and a description | It is a card: set `--button-radius: var(--vds-radius-fit)`. The button role is for one line. |
| An item in a menu, a select, a command list or a submenu | The formula alone, in every radius mode. Hovered, active and selected share one corner. A 20px menu with a 1px border and 4px of padding holds 15px items. |
| The container is a capsule | The part inside is a capsule too: `--vds-radius-full` minus any gap is still full. |
| A field or a one-line control in a large surface | Its own role, no rounder than a capsule. A capsule button in a card is right, and a text area has the corner of the fields beside it. |
| A field can hold several lines or rows | A capsule only while it is one line high: `min(var(--vds-radius-input), var(--vds-radius-7))` stops at 24px. |
| Several levels | One level at a time, each from the result of the level around it: 28px, 12px gap, 16px, 8px gap, 8px. Never from the outermost corner. |
| The part touches the edge (gap 0) | The container clips it with `overflow: hidden`, or it takes the outer radius minus the border. |
| Unequal padding | The larger gap of the two sides that meet in that corner. |

Virtari components work this out themselves: segmented controls, tabs, menus, select and command lists, field actions and bottom navigation, and every card, option card, accordion, alert, code block, table, timeline, stepper, drop zone and color picker inside a `Card`, `Dialog`, `Drawer`, `Popover`, `Fieldset` or another surface. Do not set their inner corners. The surface publishes the corner it leaves as `--vds-radius-fit`, so an element of your own in it reads that. A surface of your own subtracts with tokens and publishes the result for what is inside it:

```css
.panel { border-radius: var(--vds-radius-card); padding: var(--vds-space-2); }
.panel > * { --vds-radius-fit: max(var(--vds-radius-xs), var(--vds-radius-card) - var(--vds-space-2)); }
.panel__tile { border-radius: var(--vds-radius-fit); }
```

### Color: pick by role

| Use | Background | Text and icons on it |
| --- | --- | --- |
| Page canvas | `--vds-color-bg` | `--vds-color-text`, `--vds-color-text-muted` |
| Card or persistent panel | `--vds-surface-bg` | `--vds-color-text`, `--vds-color-text-muted` |
| Supporting group | `--vds-color-surface-container` | `--vds-color-text` |
| Nested emphasis | `--vds-color-surface-container-high` | `--vds-color-text` |
| Editable field | `--vds-field-bg`, border `--vds-field-border` | `--vds-color-text`, `--vds-color-text-placeholder` |
| Menu, popover, temporary panel | `--vds-overlay-bg` | `--vds-color-text` |
| Selected navigation item | `--vds-color-primary-container` | `--vds-color-on-primary-container` |
| Solid action or status fill | `--vds-color-{intent}-solid` | `--vds-color-on-{intent}` only |
| Soft status fill | `--vds-color-{intent}-bg` | `--vds-color-{intent}-text` |
| Status text or icon on a neutral surface | | `--vds-color-{intent}-text`, `--vds-color-icon-{intent}`; in components `Text tone`, `Icon color` |
| Inverse surface | `--vds-color-bg-inverse` | `--vds-color-text-inverse` |
| Scrim over an image | `--vds-color-scrim` | `--vds-color-on-solid` |
| Disabled | `--vds-color-bg-disabled` | `--vds-color-text-disabled`, `--vds-color-icon-disabled` |

| Line or state | Token |
| --- | --- |
| Decorative border, divider | `--vds-color-border`, `--vds-color-divider`, `--vds-surface-border` |
| Boundary of a control (input, checkbox, outlined button) | `--vds-color-border-interactive`. This is the only border role that reaches 3:1. |
| Intent border | `--vds-color-border-{intent}`, `--vds-color-border-{intent}-strong` |
| Hover, pressed, selected row | `--vds-color-surface-hover`, `--vds-color-surface-active`, `--vds-color-surface-selected` |
| Hover and pressed on a solid | `--vds-color-{intent}-solid-hover`, `--vds-color-{intent}-solid-active` |
| Link | `--vds-color-text-link`, `--vds-color-text-link-hover`, underlined |
| Keyboard focus on anything that is pressed (button, link, tab, card, checkbox) | the ring: `--vds-color-ring`, `--vds-focus-ring-width`, `--vds-focus-ring-offset` |
| A field while someone types in it | its own 1px edge in `--vds-field-focus-border`, with `--vds-field-focus-shadow`; no ring and no glow. Invalid: `--vds-field-focus-border-error` |
| Validation ring | `--vds-color-ring-error`, `--vds-color-ring-success`, `--vds-color-ring-warning` |

`{intent}` is `primary`, `success`, `warning`, `danger`, `info` or `accent`.

- Focus has three looks and no others. Something that is pressed gets the ring, under `:focus-visible` only, so a mouse never shows it. A text field turns its own edge to ink. A page of text (`Editor`, `CodeEditor`) gets no frame, because the caret already marks the place. Never add a glow, a halo or a second line to any of them.
- Use the pairs in the table. Any other pairing has not been checked for contrast. Body text needs 4.5:1; control boundaries, icons, focus rings and selected indicators need 3:1.
- A solid fill takes only its own `--vds-color-on-{intent}` ink. `--vds-color-on-warning` is dark and the others are light, so never hard-code white.
- Never use a numbered step in application code (`--vds-color-primary-9`, `--vds-color-neutral-a4`, or the legacy `--vds-color-primary-500`). Steps exist to be themed.
- Primary is not an error color. Danger is not decoration. Status is never shown by color alone: add an icon or text. Selection is never shown by tint alone.
- Disabled parts that the roles cannot reach use `opacity: var(--vds-opacity-disabled)`, never a literal opacity.
- Theming means overriding existing `--vds-*` tokens at `:root`, `[data-theme]`, `[data-brand]` or a scoped wrapper. It never means writing a color into a component.

### Surface modes

A surface mode answers one question: how does a surface separate from what is behind it? The mode is set with `data-surface-style` once, on the document root or one large region. It is never set on a single card or control and never mixed between sibling surfaces. The tokens resolve every fill, border and shadow for the active mode, so application code uses the same roles in every mode and never writes a mode's values itself.

| Mode | Separates by | Rules | Why |
| --- | --- | --- | --- |
| `tonal` (default) | lightness | Each nested level is exactly one step lighter or darker than its parent. No border and no shadow on a resting surface. Fields are filled, with a 3:1 line along the bottom edge. | Tone alone is calm and dense, and works the same in light and dark because it never depends on a shadow being visible. |
| `bordered` | line | Canvas and every surface share one fill. Container borders are quiet; control borders are strong (3:1). Never the same weight for both, no resting shadows, and never a border directly inside a bordered parent. | Lines give the sharpest structure for data-heavy screens, and the two weights tell people what is a container and what can be typed in or pressed. |
| `elevated` | shadow | Three levels only: resting, raised or hover, overlay. In dark, height is shown by a lighter surface, because a shadow on black carries no information. | Shadow reads as physical height, which suits card-based and marketing layouts. |
| `glass`, where installed | blur over the app's own backdrop | Primary text on any glass; secondary text only on thick glass (overlays). Solid fills stay opaque. At most two glass layers. No glass field inside a glass card. | Text sits over colors you do not control, so opacity has a calculated floor and is never chosen by eye. |
| `liquid-glass` | everything is glass | Surfaces, controls, bars and overlays bring their own translucent fill, tone filter and rim. Do not add `backdrop-filter`, lower a fill's opacity or put a blurred surface inside another. One tinted element per view, besides what is selected. A selected part is a nearly opaque fill lighter than its track, or the accent, never a faint shade and never a second glass. Prefer `tonal` or `glass` for reading-heavy pages. | Every translucent control competes with the content beneath it; the built-in fills keep text contrast, custom ones do not. |

In every mode:

- An overlay (menu, popover, dialog, toast) always carries a shadow. It floats over unknown content, and that is about stacking, not style.
- Every gray comes from the one neutral scale through a role. No hex grays, no gray fallback in `var()`, and no `color-mix()` to make a surface.
- A field always has a 3:1 cue: a full border in `bordered`, a bottom line in the other modes. The field component draws it; never remove it and never add a second one.
- The translucent modes fall back to solid tonal values under `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors` and where `backdrop-filter` is unsupported. Application code never writes its own `backdrop-filter`.
- Every dark rule applies to `dark-oled` as well.

### Elevation and layers

| Thing | Shadow | Layer |
| --- | --- | --- |
| Card, at rest and hovered | `--vds-surface-shadow` (set by the component) | |
| Dialog, drawer, menu, select list, popover | `--vds-overlay-shadow` (set by the component) | set by the component |
| Your own raised surface | `--vds-elevation-resting`, `--vds-elevation-raised` | |
| Your own floating or modal surface | `--vds-elevation-floating`, `--vds-elevation-modal` | |
| Your own docked bar | | `--vds-z-docked` |
| Your own sticky element | | `--vds-z-sticky` |
| Your own banner | | `--vds-z-banner` |

Layer order is sticky < banner < overlay < modal < dropdown < popover < toast < tooltip; menus sit above modals on purpose, because they open from inside them. Dialog, Drawer, menus, Select, Popover, Toast, Tooltip and Header manage their own layer, so application code should almost never write `z-index`.

In the default `tonal` surface style, `--vds-surface-shadow` and `--vds-overlay-shadow` are transparent on purpose: surfaces are separated by tone. Never add a shadow to make a card visible. If the product wants shadows, set `data-surface-style="elevated"` on the root.

### Type

Use `Text` and `Heading`. In CSS use `--vds-text-xs` to `--vds-text-6xl`, `--vds-leading-*`, `--vds-font-weight-normal|medium|semibold|bold`, `--vds-font-sans|mono` and `--vds-tracking-*`. Heading levels do not skip: `CardTitle` renders an `h3`, so a card needs an `h2` above it on the page.

### Motion

| Need | Token |
| --- | --- |
| Ordinary state change | `transition: <property> var(--vds-transition-fast)` or `-base` or `-slow` |
| Duration | `--vds-duration-fastest` 50, `-fast` 100, `-normal` 200, `-slow` 300, `-slower` 400, `-slowest` 500ms |
| Easing | `--vds-ease-out` (entering), `--vds-ease-in`, `--vds-ease-in-out`, `--vds-ease-spring`, `--vds-ease-bounce`, `--vds-ease-ios` |

Always name the animated properties: a transition with no property animates everything. Entering surfaces ease out; dismissal is direct. Springs (`--vds-spring-press`, `-quick`, `-slide`, `-settle`, `-glide`, `-bud`, `-gel`, `-swell`) are used with their own `-duration` token and only on `translate`, `scale` or `rotate`; [motion](./motion.md) says which one and why. The duration tokens become 0ms under `prefers-reduced-motion`, so motion built from them is already safe; motion built from raw values is not.

A control that changes the theme shows its new state first. The page follows `THEME_LEAD` (240 ms) later, with every effect. `ThemeSwitch` does this by itself; another control sets its own state and then calls `startThemeTransition(update, { effect, lead: THEME_LEAD })`.

### A wave

`react-wave` sends one wave of color across the page or a box, and the new content comes in behind it. It is the largest movement Virtari has, so it needs a reason.

| Moment | Use |
| --- | --- |
| The theme changes | `<ThemeSwitch effect={themeWave()} />` |
| A box becomes something else because of an action: a payment that went through, a plan that was upgraded | `playWave({ target, origin, update })` |
| An important action succeeded and nothing on the page changes | `playWave({ origin })` |
| Navigation, tabs, menus, hover, typing, automatic saving, a list that refreshes, an error, a destructive action | No wave |

One wave at a time, always as the answer to an action, and the result is also written in words.

### Breakpoints

`640`, `768`, `1024`, `1280`, `1536`px, or the `sm:` `md:` `lg:` `xl:` `2xl:` utility prefixes. No other widths.

## Layout rules that prevent overlap

Overlapping components always come from taking a box out of the layout or from sizing it by hand. These rules remove both causes.

1. Every group of siblings is laid out by one parent that is a `Stack`, `Cluster`, `Row`, `Grid` or a flex/grid container with a token `gap`.
2. Application content is never `position: absolute` or `position: fixed`, in CSS, in a style object or through the `vds-u-absolute` and `vds-u-fixed` utilities. Things that float use `Dialog`, `Drawer`, `Popover`, `DropdownMenu`, `Tooltip` or `Toast`. Things that stick use `position: sticky`.
3. No negative margins, no negative insets and no `translate` nudges.
4. No fixed height on anything that contains text. Use `min-block-size` with a size token so the box grows when text wraps or the user enlarges it.
5. No fixed pixel widths. Use the width tokens, `Container`, `Col` spans, `Grid minItemWidth`, percentages or `fr`.
6. A row that can run out of room must wrap (`Cluster` wraps by default) or its text must truncate; it must never push a sibling under another.
7. Text is never positioned over an image or another surface without a scrim.
8. Every screen is checked at 375px. Nothing scrolls sideways except a table inside `ScrollArea`.

## One level of selection

A row of tabs, segments or pills says: choose one, and what is below changes. Two such rows on top of each other ask the reader to work out which row rules which, and the second row looks like the answer to the first. **Never stack two tab-like selectors**: not `Tabs` on `Tabs`, not a `SegmentedControl` under `TabsList`, not a row of pill buttons or chips under either, and not a bar of tabs on a phone screen that already has a mode switch above it.

When the content really has two levels, keep one selector and show the other level in one of these ways:

| The second level | Show it as |
| --- | --- |
| Two to six small things | all of them together, in a `Grid`. Nothing to choose, nothing hidden. |
| Parts of one topic that are read one after another | headings on one page, with a list of contents beside it |
| Five or more destinations | a vertical list beside the panel: `Nav`, or `Tabs orientation="vertical"` |
| A setting of the panel, such as a period or a view | a `Select` or `DropdownMenu` at the end of the panel's header |
| Steps in an order | a `Stepper` |
| The main parts of an app on a phone | `BottomNav` at the bottom, and no tab row for the same choice at the top |

```tsx
// Wrong: the second row changes with the first, and four of five components are hidden
<Stack>
  <SegmentedControl aria-label="Gesture">…</SegmentedControl>
  <SegmentedControl aria-label="Component">…</SegmentedControl>
  <Preview id={component} />
</Stack>

// Right: one choice, and everything it leads to is in view
<Stack>
  <SegmentedControl aria-label="Gesture">…</SegmentedControl>
  <Grid minItemWidth="var(--vds-surface-width-xs)">
    {components.map((id) => <Preview key={id} id={id} />)}
  </Grid>
</Stack>
```

Two independent settings side by side in one `Cluster`, such as a period and a chart type, are not stacked. If they wrap under each other on a phone, one of them becomes a `Select`.

## The marker of the current item

A bar with a line along its bottom edge has one line, not two. When the current item is marked with a line, that marker **lies on the bar's bottom line and is one with it**: same edge, no gap, and the bar's line does not show through under it. A line that floats in the middle of the bar, under the text, is wrong.

1. The item is as high as the bar. Then its bottom edge is the bar's bottom edge, and the marker needs no measured offset.
2. `Header` with `Nav variant="underline"`, `"reveal"` or `"tab"` in a section, and `TabsList variant="underline"`, do this by themselves. Do not add padding, a margin or a fixed height around them.
3. A bar without a bottom line, such as a floating capsule, marks with a fill (`variant="pill"`) or with the text color, never with a line that has nothing to lie on.
4. The marker is 2px, in `--vds-color-primary-solid`. Selection is also carried by the text color and by `aria-current` or `aria-selected`.
5. In a column the same holds for the line at the side: the marker lies on the divider between the list and the panel.

## Error pages

An error page is a full-height section of its own with the message in the exact middle. `ErrorPage` does both; the rules below are about using it.

| What failed | Use | Navigation |
| --- | --- | --- |
| The whole application, or a page outside the shell (404 before sign-in, maintenance) | `ErrorPage` (`fill="screen"`, the default): at least as tall as the window | none left to show |
| One page inside the application shell | `ErrorPage fill="region"` in place of the page content | header and sidebar stay |
| One card, list or widget; the rest works | `Alert` with a retry in that place | stays |
| Nothing failed, there is just nothing to show | `EmptyState` | stays |

1. The page fills its window or region. Never put `ErrorPage` in a `Card`, a `Section` with padding, a `Center` or a `Container`: each takes away height or width. For a region, every parent up to the shell passes its height on: a flex column in which the content has `flex: 1`, or a grid row of `1fr`.
2. Below a header that stays, set `--error-page-offset` once on the shell to the header's height token, and the screen takes exactly the rest of the window.
3. The order is picture, code, title, description, actions. No margins, padding or `Stack` around the parts; the page owns its rhythm.
4. The title says what happened in the person's words. The description says whether anything was lost and what to do. The code (`Error 404`) is small and above the title, never the title itself.
5. One solid `Button size="lg"` that gets the person moving, and at most one ghost button. Buttons go one above the other on a phone by themselves.
6. Technical details go in `footer` with `ErrorPageDetails`, closed. In production show a reference number, never a stack trace, an address or a token.
7. Two boundaries: one `ErrorBoundary` around the application with a screen, one around the routed content with a region and `resetKeys={[route]}`, so that going to another page clears the error. Set `focusOnMount` on both.
8. The fallback uses nothing that may be what broke: no data fetching, no store, no router hook outside the router. When a chunk may be gone after a deploy, the action reloads the page.

## Checked rules

<!-- virtari-rules:start -->
| ID | Name | Fails on | Do instead |
| --- | --- | --- | --- |
| VDS001 | raw-color | hex, `rgb()`, `hsl()`, `oklch()` or a named color, in CSS, style objects or color props | a color role from the tables above |
| VDS002 | raw-spacing | px, rem, em or viewport units in margin, padding, gap or inset; border widths other than 1px and 2px; a token scaled by an arbitrary factor; a raw length passed as a prop | a spacing role or `--vds-space-*` |
| VDS003 | raw-size | px, rem or em in width, height, `flex`, flex-basis or grid tracks | `--vds-size-*`, the width tokens, `%`, `fr`, or content sizing |
| VDS004 | raw-radius | any literal radius, including `50%` and `9999px` | a `--vds-radius-*` role |
| VDS005 | raw-shadow | a hand-written `box-shadow`, `text-shadow`, `filter` or `backdrop-filter` | an elevation role |
| VDS006 | raw-typography | literal font size, line height, weight, family or tracking, including keywords such as `small` | the type tokens, `Text`, `Heading` |
| VDS007 | raw-z-index | any layer number other than `auto`, `0`, `1`, `-1`, including one in a fallback | a `--vds-z-*` role |
| VDS008 | raw-motion | literal durations, `cubic-bezier()`, `steps()`, keyword easings, `transition: all`, a transition that names no property | `--vds-transition-*`, `--vds-duration-*`, `--vds-ease-*` |
| VDS009 | raw-custom-property | an application custom property, SCSS or Less variable, or mixin argument that carries a raw length, color or duration | build it from Virtari tokens |
| VDS010 | unknown-token | `var(--vds-…)` naming a token that is not installed | a real name; the checker suggests the closest |
| VDS011 | invented-token | declaring a new `--vds-*` name in application code | override an existing token, or use an `--app-*` name built from tokens |
| VDS012 | unknown-utility | a `vds-u-*` class that is not generated, including arbitrary values, `hover:` variants and names built by concatenation; utilities used without importing their stylesheet | a class from the utility inventory |
| VDS013 | foreign-utility | Tailwind-style classes (`flex gap-4 p-6`) that no stylesheet defines | layout primitives or `vds-u-*` |
| VDS014 | unknown-breakpoint | `@media` and `@custom-media` widths other than the five breakpoints | 640, 768, 1024, 1280, 1536px |
| VDS015 | primitive-color | `var(--vds-color-primary-9)` and other numbered ramp steps | a semantic color role |
| VDS016 | mixed-surface | a `background` built with `color-mix()` | a surface role; all surfaces come from one neutral scale |
| VDS020 | physical-direction | `margin-left`, `padding-right`, `left`, `right`, `text-align: left`, `border-top-left-radius`, four-value shorthands with different left and right sides | logical properties |
| VDS021 | out-of-flow | `position: absolute` or `fixed` in CSS, style objects, custom properties, or the `vds-u-absolute` and `vds-u-fixed` utilities | layout primitives and overlay components |
| VDS022 | displaced-box | negative margins, negative insets, `translate` and `matrix` transforms | change the parent's gap or padding role |
| VDS023 | important | `!important` | plain selectors; Virtari styles are layered and lose to them |
| VDS024 | focus-removed | `outline: none`, `0`, `transparent` or `hidden`, except under `:focus:not(:focus-visible)` | keep the shared focus ring |
| VDS025 | surface-mode | `data-surface-style` with a value the installed tokens do not define, or set on a single card, field or control | set the mode once, on the root or a large region |
| VDS026 | stacked-selectors | a horizontal `TabsList` or `SegmentedControl` directly under another one, or first in the panel of horizontal tabs | one selector, and the second level as in "One level of selection" |
| VDS027 | floating-marker | `text-decoration: underline` or `text-underline-offset` on a selector for the current item (`[aria-current]`, `[data-current]`, `[data-active]`, `[aria-selected]`) | `Nav variant="underline"` inside `Header`, or `Tabs`, which put the marker on the bar's line |
| VDS030 | raw-element | raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>`, `<hr>`, also through `createElement`, `as=` or `motion.*`; `role="button"` and similar on a plain element; click handlers on non-interactive elements | the Virtari component |
| VDS031 | package-import | importing `@virtari-packages/*` in a project that has `virtari.json` | import from the local target |
| VDS032 | unnamed-control | a form control with no `id`, wrapping label or field, `aria-label` or `aria-labelledby`; an icon-only or empty button with no `aria-label` | a bound `Label`, or `aria-label`; for `Select`, name the `SelectTrigger` |
| VDS033 | hand-sized-icon | `size`, `width`, `height` or a size style on an icon inside a component that has text: `Button`, `Toggle`, `TabsTrigger`, `SegmentedControlItem`, `Chip`, `Badge`, `NavItem`, `InputField`, `InputIcon`, menu, command and select items, `Heading`, `Text`, `Label`, a card, dialog or drawer title, `AlertIcon` and the like; or a sized icon beside a `Heading` or `Text` in a `Cluster` | leave the size out; the component sets it. Beside a heading or a text, use its `leftSection`. See "Icons beside text" |
| VDS090 | allow-without-reason | a `virtari-allow` comment with no rule ID, more than one rule ID, a reason shorter than three words, or no matching finding | write the reason, or delete the comment |
<!-- virtari-rules:end -->

The checker does not read print styles (`@media print`, `@page`), `@font-face` family names, or durations inside a `prefers-reduced-motion` block. It does not read declaration, config and test files, or `dist`, `build`, `out` and `coverage` at the project root.

## Exceptions

A rule may be waived for one finding, with a reason, and only when no token or component can express the need:

```css
/* virtari-allow VDS021: chart tooltip follows the pointer inside the canvas */
.chart__tooltip { position: absolute; }
```

In JSX write `{/* virtari-allow VDS030: third-party widget requires a native input */}` on the line above. The comment must be one line, directly above the line it covers or trailing on it, with exactly one rule ID and a reason of at least three words. One comment waives one finding. Every exception is printed in the check output, a malformed or unused comment fails (VDS090, which cannot itself be waived), and `virtari check --no-allow` ignores all of them for an audit.

An agent must not add an exception to make a check pass; it must ask the person first. A badge on a card corner, a dot on an avatar and a centred element are not reasons: the recipes above cover them.

When a design genuinely needs a value that no token expresses, the fix is to add the token to the Virtari source as a design-system change, then use it.

## What the checker cannot see

These still need eyes, and step 4 of the loop exists for them:

- whether the right role was chosen (a `danger` fill on a decorative badge passes the checker)
- whether nested corners follow the radius hierarchy
- whether a surface mode's rules hold: one step between nested levels, no double borders, at most two glass layers
- contrast of a pairing that is not in the color table
- overlap caused by content, such as a long translated label in a narrow column, or by stacking items in one grid cell
- raw values that arrive at runtime: computed in JavaScript, returned from a function, or passed as numeric props
- CSS written with escapes or generated by a preprocessor function
- keyboard order, focus return after an overlay closes, heading levels and screen-reader wording
- whether every control has its states: rest, hover, active, focus-visible, disabled, read-only, invalid

## Component rules

Which component to use for a need, when a new component may be made, when an installed one may be edited and which classes may be written are in [component-rules.md](./component-rules.md), with rules `VCP001` to `VCP022`.

## Rules for the design file

The same rules apply on the canvas, where the checker cannot run. They have their own IDs, `VDF001` to `VDF020`, in [design-file-rules.md](./design-file-rules.md): what fails, what to do instead, and whether the design tool's audit, the overlap audit or a review finds it. The `virtari-design-file` skill is the working method, and its `references/overlap-audit.mjs` checks overlap, spacing between variants and spill on a page read from the design tool.

React Native has the same rules with `VDN` numbers in `native/docs/design-rules.md`, checked by `native/scripts/virtari-native-check.mjs`.

````