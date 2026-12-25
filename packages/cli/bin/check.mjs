#!/usr/bin/env node
// Virtari design-rule checker. Zero dependencies; runs as `virtari check` or
// directly as `node check.mjs`. Every rule is documented under the same ID in
// docs/design-rules.md; scripts/tests/design-rules.test.mjs keeps both in step.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

export const RULES = {
  VDS001: { name: "raw-color", fix: "Use a semantic color role such as var(--vds-color-text), var(--vds-color-surface-container) or var(--vds-color-border). Never write hex, rgb(), hsl(), oklch() or a named color." },
  VDS002: { name: "raw-spacing", fix: "Use a spacing role (var(--vds-stack-gap), var(--vds-surface-padding-inline), ...) or a var(--vds-space-*) step." },
  VDS003: { name: "raw-size", fix: "Use var(--vds-size-*) for control heights, var(--vds-surface-width-*), var(--vds-container-width-*) or var(--vds-sidebar-width-*) for widths, or let content and the layout primitives size the box." },
  VDS004: { name: "raw-radius", fix: "Use a radius role such as var(--vds-radius-control), var(--vds-radius-button), var(--vds-radius-card) or var(--vds-radius-full)." },
  VDS005: { name: "raw-shadow", fix: "Use an elevation role: var(--vds-elevation-flat|resting|raised|floating|modal), or var(--vds-surface-shadow) / var(--vds-overlay-shadow)." },
  VDS006: { name: "raw-typography", fix: "Use var(--vds-text-*), var(--vds-leading-*), var(--vds-font-weight-*), var(--vds-font-sans|mono) and var(--vds-tracking-*), or the Text and Heading components." },
  VDS007: { name: "raw-z-index", fix: "Use a layer role: var(--vds-z-docked|sticky|banner|overlay|modal|dropdown|popover|toast|tooltip). Only auto, 0, 1 and -1 may be written literally." },
  VDS008: { name: "raw-motion", fix: "Use var(--vds-transition-*) or var(--vds-duration-*) with var(--vds-ease-*). Name the properties you animate; never `all`." },
  VDS009: { name: "raw-custom-property", fix: "An application custom property must be built from Virtari tokens, for example --panel-gap: var(--vds-space-4). Do not store a raw length or color in it." },
  VDS010: { name: "unknown-token", fix: "This --vds-* name does not exist in the installed Virtari source. Pick a real one from the token inventory; do not guess names." },
  VDS011: { name: "invented-token", fix: "Application code may override existing --vds-* tokens but must not declare new ones. Use your own prefix (for example --app-*) built from Virtari tokens, or add the token upstream." },
  VDS012: { name: "unknown-utility", fix: "This vds-u-* class is not generated. There are no arbitrary values, state variants or negative steps. Use a class from the utility inventory, or `virtari add virtari-utilities` if none are installed." },
  VDS013: { name: "foreign-utility", fix: "This looks like a Tailwind class and no stylesheet defines it. Use a Virtari layout primitive (Stack, Cluster, Row, Grid) or the matching vds-u-* utility." },
  VDS014: { name: "unknown-breakpoint", fix: "Use the Virtari breakpoints only: 640, 768, 1024, 1280 or 1536px (40, 48, 64, 80, 96rem), or the sm: md: lg: xl: 2xl: utility prefixes." },
  VDS015: { name: "primitive-color", fix: "Use a semantic role (--vds-color-text, --vds-color-surface-*, --vds-color-{intent}-bg|solid|text, --vds-color-border-{intent}, --vds-color-on-{intent}) instead of a numbered ramp step. Ramp steps exist to be themed, not consumed." },
  VDS016: { name: "mixed-surface", fix: "Do not build a background with color-mix(). Every surface comes from one neutral scale through a role: --vds-color-bg, --vds-surface-bg, --vds-color-surface-container(-low|-high), --vds-field-bg, --vds-overlay-bg, or --vds-color-{intent}-bg for a status tint." },
  VDS020: { name: "physical-direction", fix: "Use logical properties so the layout survives RTL: margin-inline-start, padding-inline-end, inset-inline-start, border-inline-end, text-align: start|end, border-start-start-radius." },
  VDS021: { name: "out-of-flow", fix: "Do not position application content with absolute or fixed (in CSS, a style object or the vds-u-absolute / vds-u-fixed utilities); it is the main cause of overlapping components. Use Stack, Cluster, Row, Grid or the overlay components (Dialog, Drawer, Popover, Tooltip, Toast), which position themselves. A corner badge goes at the end of a Cluster with justify between in the card header." },
  VDS022: { name: "displaced-box", fix: "Do not move a box out of its layout slot with a negative margin, a negative inset or a translate. Change the gap or padding role on the parent instead." },
  VDS023: { name: "important", fix: "Remove !important. Virtari styles live in cascade layers, so unlayered application CSS already wins over every normal Virtari declaration." },
  VDS024: { name: "focus-removed", fix: "Never remove the focus outline. Keep the shared :focus-visible ring (2px, var(--vds-color-ring)); if a component needs another shape, draw an equally visible replacement with var(--vds-focus-ring-width) and var(--vds-color-ring)." },
  VDS025: { name: "surface-mode", fix: "Set data-surface-style once, on the document root or a large region, to a mode the installed tokens define. Never set it on a single card, field or control, and never mix modes between sibling surfaces." },
  VDS026: { name: "stacked-selectors", fix: "Keep one tab-like selector and show the second level another way: the items together in a Grid, headings on one page, a Select in the panel's header, or a vertical list beside the panel." },
  VDS027: { name: "floating-marker", fix: "Do not underline the current item's text to mark it. In a bar with a bottom line the marker lies on that line: use Nav variant=\"underline\" inside Header, or Tabs, which draw it there." },
  VDS030: { name: "raw-element", fix: "Use the Virtari component instead of the raw element, a role attribute or a click handler on a non-interactive element (`virtari add <item>` if it is not installed yet)." },
  VDS031: { name: "package-import", fix: "This project owns its Virtari source. Import from the local target named in virtari.json, not from the published @virtari-packages scope." },
  VDS032: { name: "unnamed-control", fix: "Give the control an accessible name: a visible Label bound by id/htmlFor, a wrapping label or Field, or a non-empty aria-label / aria-labelledby. For Select, name the SelectTrigger. Icon-only buttons always need aria-label." },
  VDS033: { name: "hand-sized-icon", fix: "Remove size, width, height and size styles from the icon: <IconPlus /> or <Icon icon={IconPlus} />. Beside a text, give it to the text: <Heading leftSection={<IconPlus />}>. The component sizes its icons to fit its text. For a larger icon, choose a larger size of the component." },
  VDS090: { name: "allow-without-reason", fix: "Write the exception as a one-line comment directly above the line: `virtari-allow VDS0NN: <why this case cannot follow the rule>`, with one rule ID and a reason of at least three words. One comment waives one finding." },
};

const RAW_ELEMENTS = {
  button: "Button (virtari add button)",
  input: "Input, NumberInput, Checkbox, RadioGroup, Switch, Slider, OtpInput, DatePicker or FileUpload",
  select: "Select (virtari add select)",
  textarea: "Textarea (virtari add textarea)",
  dialog: "Dialog, AlertDialog or Drawer",
  table: "Table or DataTable",
  hr: "Separator (virtari add separator)",
};

const SKIP_DIRECTORIES = new Set(["node_modules", ".git", ".next", ".nuxt", ".turbo", ".cache", ".vercel", ".output", ".agents", ".virtari", ".claude", ".cursor", ".github", "storybook-static"]);
// Build output is skipped only at the project root; `src/app/build` is a route.
const ROOT_SKIP_DIRECTORIES = new Set(["dist", "build", "out", "coverage"]);
const STYLE_EXTENSIONS = new Set([".css", ".scss", ".less", ".pcss", ".postcss"]);
const SCRIPT_EXTENSIONS = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".cjs", ".mts", ".cts"]);
const MARKUP_EXTENSIONS = new Set([".html", ".htm", ".vue", ".svelte", ".astro", ".mdx"]);

const NAMED_COLORS = new Set("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" "));

const COLOR_PROPERTY = /^(color|background|background-color|background-image|border|border-(top|right|bottom|left|inline|block|inline-start|inline-end|block-start|block-end)|border-color|border-[a-z-]+-color|outline|outline-color|fill|stroke|caret-color|accent-color|text-decoration|text-decoration-color|text-emphasis-color|column-rule|column-rule-color|box-shadow|text-shadow|scrollbar-color|stop-color|flood-color|lighting-color)$/;
const SPACING_PROPERTY = /^(margin|padding|scroll-margin|scroll-padding)(-[a-z-]+)?$|^(gap|row-gap|column-gap|grid-gap|grid-row-gap|grid-column-gap|text-indent)$|^inset(-[a-z-]+)?$|^(top|right|bottom|left)$/;
const MARGIN_PROPERTY = /^margin(-[a-z-]+)?$/;
const SIZE_PROPERTY = /^(min-|max-)?(width|height|inline-size|block-size)$|^(flex|flex-basis|grid|grid-template|columns|column-width|background-size|perspective)$|^grid-template-(columns|rows)$|^grid-auto-(columns|rows)$/;
const RADIUS_PROPERTY = /^border-([a-z]+-)*radius$/;
const SHADOW_PROPERTY = /^(box-shadow|text-shadow|filter|backdrop-filter|-webkit-backdrop-filter)$/;
const BORDER_WIDTH_PROPERTY = /^(border|outline)(-[a-z-]+)?$|^column-rule(-width)?$/;
const MOTION_PROPERTY = /^(transition|animation)(-[a-z-]+)?$/;
const PHYSICAL_PROPERTY = /^(margin|padding|border|scroll-margin|scroll-padding)-(left|right)(-[a-z]+)?$|^(left|right)$|^border-(top|bottom)-(left|right)-radius$/;
const PHYSICAL_VALUE_PROPERTY = /^(text-align|float|clear|justify-content|justify-items|justify-self|place-content|place-items|place-self|caption-side|transform-origin|background-position)$/;
const FOUR_SIDED_PROPERTY = /^(margin|padding|inset|border-width|border-style|border-color|scroll-margin|scroll-padding)$/;
const NUMBER = "[-+]?(?:\\d*\\.)?\\d+(?:e[-+]?\\d+)?";
const RAW_LENGTH = new RegExp(`(?<![\\w.#-])${NUMBER}(px|rem|em|pt|pc|cm|mm|in|q|ex|rlh|lh)\\b`, "gi");
const ANY_LENGTH = new RegExp(`(?<![\\w.#-])${NUMBER}(px|rem|em|pt|pc|cm|mm|in|q|ex|rlh|lh|ch|vw|vh|vmin|vmax|dvh|svh|lvh|dvw|svw|lvw|cqw|cqh|cqi|cqb|%)(?![\\w-])`, "gi");
const SPACING_LENGTH = new RegExp(`(?<![\\w.#-])${NUMBER}(px|rem|em|pt|pc|cm|mm|in|q|ex|rlh|lh|ch|vw|vh|vmin|vmax|dvh|svh|lvh|dvw|svw|lvw)(?![\\w-])`, "gi");
const HEX_COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i;
const COLOR_FUNCTION = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/i;
const BREAKPOINTS_PX = [640, 768, 1024, 1280, 1536];
const TAILWIND_SHAPE = /^(?:[a-z0-9-]+:)*-?(?:(?:p|m|px|py|pt|pr|pb|pl|ps|pe|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y|w|h|min-w|min-h|max-w|max-h|size|inset|top|right|bottom|left|z|basis|leading|tracking|opacity|order|grid-cols|grid-rows|col-span|row-span|translate-x|translate-y|scale|rotate|duration|delay|rounded(?:-[trblse]{1,2})?|border(?:-[trblxyse])?|ring|outline|shadow|blur|text|font|bg|from|via|to|fill|stroke|divide|placeholder|accent|caret|decoration)-(?:\[[^\]]+\]|[a-z0-9./%-]+)|flex|inline-flex|grid|inline-grid|block|inline-block|hidden|flex-row|flex-col|flex-wrap|flex-nowrap|flex-1|flex-auto|flex-none|grow|shrink|shrink-0|items-(?:start|end|center|baseline|stretch)|justify-(?:start|end|center|between|around|evenly)|self-(?:start|end|center|stretch|auto)|content-(?:start|end|center|between|around)|absolute|relative|fixed|sticky|static|rounded|border|shadow|truncate|uppercase|lowercase|capitalize|italic|underline|antialiased|container|sr-only|overflow-(?:hidden|auto|scroll|visible)|overflow-[xy]-(?:hidden|auto|scroll)|transition|transition-(?:all|colors|opacity|transform)|cursor-pointer|pointer-events-none|select-none|whitespace-nowrap|mx-auto)$/;

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function lineStarts(text) {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) if (text.charCodeAt(index) === 10) starts.push(index + 1);
  return starts;
}

function locate(starts, offset) {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return { line: low + 1, column: offset - starts[low] + 1 };
}

function blank(text) {
  return text.replace(/[^\n]/g, " ");
}

// `//` is a comment only in SCSS and Less; in CSS it would hide the rest of the line from the check but not from the browser.
function stripCssComments(text, scssLineComments) {
  let result = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (scssLineComments) result = result.replace(/(^|[\s;{}])\/\/[^\n]*/g, (match, lead) => lead + blank(match.slice(lead.length)));
  return result;
}

function balanced(text, openIndex, open, close) {
  let depth = 0;
  let quote = null;
  for (let index = openIndex; index < text.length; index += 1) {
    const character = text[index];
    if (quote) {
      if (character === "\\") index += 1;
      else if (character === quote) quote = null;
      continue;
    }
    if (character === '"' || character === "'" || character === "`") quote = character;
    else if (character === open) depth += 1;
    else if (character === close) {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function levenshtein(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

function nearest(name, candidates, count = 3) {
  const stem = name.split("-").slice(0, 4).join("-");
  const pool = [];
  for (const candidate of candidates) {
    if (Math.abs(candidate.length - name.length) > 12) continue;
    pool.push([levenshtein(name, candidate) - (candidate.startsWith(stem) ? 3 : 0), candidate]);
  }
  return pool.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).slice(0, count).map((entry) => entry[1]);
}

/* ── Inventory: what the installed Virtari source actually defines ───────── */

function walk(directory, visit, skip = SKIP_DIRECTORIES, deeper = skip) {
  let entries;
  try {
    entries = readdirSync(directory, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!skip.has(entry.name)) walk(absolute, visit, deeper, deeper);
    } else if (entry.isFile()) visit(absolute);
  }
}

/** Build the inventory of real tokens, utilities and classes from stylesheet text. */
export function inventoryFromStyles(stylesheets) {
  const tokens = new Map();
  const utilities = new Set();
  const classes = new Set();
  // Tonal is part of the tokens and has no selector of its own.
  const surfaceStyles = new Set(["tonal"]);
  for (const stylesheet of stylesheets) {
    const text = stripCssComments(stylesheet, false);
    for (const match of text.matchAll(/(?<![\w-])(--vds-[a-z0-9-]+)\s*:\s*([^;{}]+)/gi)) if (!tokens.has(match[1])) tokens.set(match[1], match[2].trim());
    for (const match of text.matchAll(/\[data-surface-style=["']?([a-z-]+)["']?\]/g)) surfaceStyles.add(match[1]);
    for (const match of text.matchAll(/\.((?:\\.|[a-zA-Z0-9_-])+)/g)) {
      const name = match[1].replace(/\\(.)/g, "$1");
      if (/^(?:[a-z0-9]+:)?vds-u-/.test(name)) utilities.add(name);
      classes.add(name);
    }
  }
  return { tokens, utilities, classes, surfaceStyles };
}

export function readInventory(directories) {
  const stylesheets = [];
  for (const directory of directories) {
    walk(directory, (file) => {
      if (STYLE_EXTENSIONS.has(path.extname(file))) stylesheets.push(readFileSync(file, "utf8"));
    }, new Set(["node_modules", ".git"]));
  }
  return inventoryFromStyles(stylesheets);
}

function spacingScale(inventory) {
  const scale = [];
  for (const [name, value] of inventory.tokens) {
    if (!/^--vds-space-[0-9a-z-]+$/.test(name)) continue;
    const match = /^(-?(?:\d*\.)?\d+)(rem|px)?$/.exec(value);
    if (match) scale.push([name, Number(match[1]) * (match[2] === "rem" ? 16 : 1)]);
  }
  return scale;
}

function toPixels(length) {
  const match = /^([-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?)(px|rem|em)$/i.exec(length);
  if (!match) return null;
  return Math.abs(Number(match[1])) * (match[2].toLowerCase() === "px" ? 1 : 16);
}

/* ── Value rules ─────────────────────────────────────────────────────────── */

function withoutVars(value) {
  // Drop var(--name and keep any fallback, so `var(--x, 16px)` still exposes 16px.
  return value.replace(/var\(\s*--[\w-]+\s*,?/gi, " ").replace(/\benv\([^)]*\)/gi, " ");
}

function hasRawColor(value, namedToo) {
  const bare = withoutVars(value).replace(/url\([^)]*\)/gi, " ");
  if (HEX_COLOR.test(bare)) return HEX_COLOR.exec(bare)[0];
  if (COLOR_FUNCTION.test(bare)) return `${COLOR_FUNCTION.exec(bare)[1]}()`;
  if (namedToo) for (const word of bare.toLowerCase().match(/[a-z]+/g) ?? []) if (NAMED_COLORS.has(word)) return word;
  return null;
}

function rawLengths(value, pattern = RAW_LENGTH) {
  return [...withoutVars(value).matchAll(pattern)].map((match) => match[0]).filter((length) => Number.parseFloat(length) !== 0);
}

function isNegative(value) {
  return /(^|[\s(,])-\s*(?:\d|\.\d|\$|@)|\*\s*-\s*1\b|(^|[\s(,])-\s*1\s*\*|\b0(?:px|rem|em|%)?\s+-\s+|calc\(\s*-/.test(value);
}

function arbitraryFactor(value) {
  const match = /[*/]\s*([-+]?(?:\d*\.)?\d+)(?![\w.%])|(?<![\w.])([-+]?(?:\d*\.)?\d+)\s*\*/.exec(withoutVars(value));
  if (!match) return null;
  const factor = Number(match[1] ?? match[2]);
  return [-1, 1, 2, 0.5].includes(factor) ? null : String(match[1] ?? match[2]);
}

function suggestSpace(length, context) {
  const pixels = /^-|em$/i.test(length) && !/rem$/i.test(length) ? null : toPixels(length);
  if (pixels === null || !context.scale.length) return "";
  const exact = context.scale.find((entry) => entry[1] === pixels);
  if (exact) return ` ${length} is var(${exact[0]}).`;
  const sorted = [...context.scale].sort((a, b) => Math.abs(a[1] - pixels) - Math.abs(b[1] - pixels)).slice(0, 2);
  return ` ${length} is not on the scale; the nearest steps are ${sorted.map((entry) => `var(${entry[0]}) = ${entry[1]}px`).join(" and ")}.`;
}

export function checkDeclaration(property, rawValue, context, scope = {}) {
  const found = [];
  const add = (rule, message) => found.push({ rule, message });
  const prop = property.trim();
  const lower = prop.toLowerCase();
  let value = rawValue.trim();
  if (scope.print) return found; // Paper has no theme; print rules are out of scope.

  if (/!\s*important/i.test(value)) {
    add("VDS023", `${prop} uses !important.`);
    value = value.replace(/!\s*important/i, "").trim();
  }

  for (const match of value.matchAll(/--vds-[a-z0-9-]+/gi)) {
    if (!context.inventory.tokens.size || context.inventory.tokens.has(match[0])) continue;
    if (/^--vds-color-[a-z]+-a?\d{1,3}$/i.test(match[0])) {
      add("VDS015", `${match[0]} is a numbered ramp step, and not one that exists.`);
      continue;
    }
    const hints = nearest(match[0], context.inventory.tokens.keys());
    add("VDS010", `${match[0]} is not a Virtari token.${hints.length ? ` Closest real names: ${hints.join(", ")}.` : ""}`);
  }

  if (!/^--vds-/.test(lower)) {
    const step = /--vds-color-[a-z]+-a?\d{1,3}\b/i.exec(value);
    if (step && context.inventory.tokens.has(step[0])) add("VDS015", `${step[0]} is a raw ramp step.`);
  }
  if (/^outline(-style|-width|-color)?$/.test(lower) && !scope.focusNotVisible && /(^|\s)(none|hidden|transparent|0|0px)(\s|$)/i.test(value)) add("VDS024", `${prop}: ${value} removes the focus indicator.`);

  if (scope.current && (lower === "text-underline-offset" || (/^text-decoration(-line)?$/.test(lower) && /\bunderline\b/i.test(value)))) add("VDS027", `${prop}: ${value} draws the current item's marker under its text, not on the bar's own line.`);

  if (lower.startsWith("--") || /^[$@][\w-]+$/.test(prop)) {
    if (/^--vds-/.test(lower)) {
      if (context.inventory.tokens.size && !context.inventory.tokens.has(prop)) add("VDS011", `${prop} is declared here but is not a Virtari token.`);
      return found; // Overriding an existing token is the supported theming route.
    }
    const color = hasRawColor(value, false);
    if (color) add("VDS009", `${prop} stores the raw color ${color}.`);
    const lengths = rawLengths(value);
    if (lengths.length) add("VDS009", `${prop} stores the raw length ${lengths[0]}.${suggestSpace(lengths[0], context)}`);
    if (/\bcubic-bezier\(|(?<![\w.-])(?:\d*\.)?\d+m?s\b/i.test(withoutVars(value)) && !/^0m?s$/.test(value)) add("VDS009", `${prop} stores a raw duration or easing.`);
    if (/^(absolute|fixed)$/i.test(value)) add("VDS021", `${prop} stores position: ${value}.`);
    return found;
  }

  const color = lower === "content" ? null : hasRawColor(value, COLOR_PROPERTY.test(lower));
  if (color && !SHADOW_PROPERTY.test(lower)) add("VDS001", `${prop} uses the raw color ${color}.`);

  if (/^background(-color)?$/.test(lower) && /\bcolor-mix\(/i.test(value)) add("VDS016", `${prop} mixes its own surface color.`);

  if (PHYSICAL_PROPERTY.test(lower)) add("VDS020", `${prop} is a physical left/right property.`);
  if (PHYSICAL_VALUE_PROPERTY.test(lower) && /(^|[\s-])(left|right)(\s|$)/i.test(value)) add("VDS020", `${prop}: ${value} is a physical direction.`);
  if (FOUR_SIDED_PROPERTY.test(lower)) {
    const sides = splitTopLevel(value, " ").map((part) => part[0].trim()).filter(Boolean);
    if (sides.length === 4 && sides[1] !== sides[3]) add("VDS020", `${prop}: ${value} sets different left and right sides in a physical shorthand.`);
  }

  const factor = arbitraryFactor(value);
  if (SPACING_PROPERTY.test(lower)) {
    const lengths = rawLengths(value, SPACING_LENGTH);
    if (lengths.length) add("VDS002", `${prop} uses the raw length ${lengths[0]}.${suggestSpace(lengths[0], context)}`);
    else if (factor) add("VDS002", `${prop} scales a token by ${factor}, which is a raw value in disguise.`);
    if ((MARGIN_PROPERTY.test(lower) || /^inset(-|$)|^(top|right|bottom|left)$/.test(lower)) && isNegative(value)) add("VDS022", `${prop} is negative, which pulls this box over its neighbour.`);
  } else if (SIZE_PROPERTY.test(lower)) {
    const lengths = rawLengths(value);
    if (lengths.length) add("VDS003", `${prop} uses the raw length ${lengths[0]}.`);
    else if (factor) add("VDS003", `${prop} scales a token by ${factor}, which is a raw value in disguise.`);
  } else if (RADIUS_PROPERTY.test(lower)) {
    const lengths = rawLengths(value, ANY_LENGTH);
    if (lengths.length) add("VDS004", `${prop} uses the raw value ${lengths[0]}.`);
  } else if (SHADOW_PROPERTY.test(lower)) {
    if (!/^(none|inherit|initial|unset|revert)$/i.test(value) && (rawLengths(value).length || hasRawColor(value, true))) add("VDS005", `${prop} is written by hand.`);
  } else if (lower === "z-index") {
    const rest = value.replace(/var\(\s*--vds-z-[\w-]+\s*\)/gi, "");
    if (/\d/.test(rest) && !/^(0|1|-1)$/.test(value)) add("VDS007", `z-index: ${value} is a raw layer number.`);
  } else if (lower === "font-size" || lower === "letter-spacing" || lower === "word-spacing") {
    const lengths = rawLengths(value, ANY_LENGTH);
    if (lengths.length) add("VDS006", `${prop} uses the raw value ${lengths[0]}.`);
    else if (lower === "font-size" && /^(xx-small|x-small|small|medium|large|x-large|xx-large|xxx-large|smaller|larger)$/i.test(value)) add("VDS006", `font-size uses the keyword ${value}.`);
    else if (factor) add("VDS006", `${prop} scales a token by ${factor}, which is a raw value in disguise.`);
  } else if (lower === "line-height") {
    if (/(?<![\w.#-])(?:\d*\.)?\d+/.test(withoutVars(value))) add("VDS006", `line-height uses the raw value ${value}.`);
  } else if (lower === "font-weight" || lower === "font-variation-settings") {
    if (/\d|^(bold|bolder|lighter)$/i.test(withoutVars(value))) add("VDS006", `${prop} uses the raw value ${value}.`);
  } else if (lower === "font-family" || lower === "font") {
    const rest = withoutVars(value).replace(/\b(sans-serif|serif|monospace|system-ui|ui-[a-z-]+|cursive|fantasy|emoji|math)\b/gi, "").replace(/[\s,)/]/g, "");
    if (!scope.fontFace && !/^(inherit|initial|unset|revert)$/i.test(value) && rest !== "") add("VDS006", `${prop} is written by hand.`);
  } else if (BORDER_WIDTH_PROPERTY.test(lower) && !/offset/.test(lower)) {
    const lengths = rawLengths(value).filter((length) => !/^[12]px$/i.test(length));
    if (lengths.length) add("VDS002", `${prop} uses the raw length ${lengths[0]}; only 1px and 2px strokes may be literal.`);
  } else if (MOTION_PROPERTY.test(lower)) {
    if (scope.reducedMotion || /^(none|inherit|initial|unset|revert)$/i.test(value)) return found;
    const bare = withoutVars(value);
    const durations = [...bare.matchAll(/(?<![\w.-])([-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?)m?s\b/gi)].filter((match) => Number(match[1]) !== 0);
    if (durations.length) add("VDS008", `${prop} uses the raw duration ${durations[0][0]}.`);
    if (/\b(cubic-bezier|linear|steps)\(/i.test(bare)) add("VDS008", `${prop} uses a hand-written easing curve.`);
    else if (/(^|[\s,])(ease|ease-in|ease-out|ease-in-out)(?=[\s,]|$)/i.test(bare)) add("VDS008", `${prop} uses a keyword easing instead of var(--vds-ease-*).`);
    if (lower === "transition" || lower === "transition-property") {
      if (/(^|[\s,])all([\s,]|$)/i.test(value)) add("VDS008", `${prop} animates \`all\`.`);
      else if (lower === "transition" && splitTopLevel(value, ",").some((part) => /^\s*(var\(|[-+.\d])/.test(part[0]))) add("VDS008", "transition names no property, so it animates everything.");
    }
  } else if (lower === "position") {
    if (/^(absolute|fixed)$/i.test(value)) add("VDS021", `position: ${value} takes this box out of the layout flow.`);
  } else if (/^(-webkit-|-ms-|-moz-)?transform$/.test(lower) || lower === "translate") {
    const moves = lower === "translate" ? !/^(none|0|0 0|inherit|initial|unset)$/i.test(value) : [...value.matchAll(/translate(?:3d|x|y|z)?\(([^)]*(?:\([^)]*\)[^)]*)*)\)/gi)].some((match) => /[1-9]|var\(/.test(match[1])) || /\bmatrix(3d)?\(/i.test(value);
    if (moves) add("VDS022", `${prop} moves the box out of its layout slot.`);
  } else if (lower !== "content") {
    const lengths = rawLengths(value);
    if (lengths.length) add("VDS002", `${prop} uses the raw length ${lengths[0]}.`);
  }
  return found;
}

/* ── Scanners ────────────────────────────────────────────────────────────── */

// Blanks real comments in a script so prose is never scanned as interface code.
function maskScript(text) {
  const out = text.split("");
  const comments = [];
  const blankRange = (from, to) => {
    for (let index = from; index < to; index += 1) if (out[index] !== "\n") out[index] = " ";
    comments.push([from, to]);
  };
  const length = text.length;
  let index = 0;
  while (index < length) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '"' || character === "'") {
      let cursor = index + 1;
      while (cursor < length && text[cursor] !== character && text[cursor] !== "\n") cursor += text[cursor] === "\\" ? 2 : 1;
      index = text[cursor] === character ? cursor + 1 : index + 1; // An apostrophe in JSX text is not a string.
    } else if (character === "`") {
      let cursor = index + 1;
      while (cursor < length && text[cursor] !== "`") cursor += text[cursor] === "\\" ? 2 : 1;
      index = cursor + 1;
    } else if (character === "/" && next === "/" && text[index - 1] !== ":") {
      let cursor = index;
      while (cursor < length && text[cursor] !== "\n") cursor += 1;
      blankRange(index, cursor);
      index = cursor;
    } else if (character === "/" && next === "*") {
      const close = text.indexOf("*/", index + 2);
      const end = close === -1 ? length : close + 2;
      blankRange(index, end);
      index = end;
    } else index += 1;
  }
  return { code: out.join(""), comments };
}

function collectAllowances(text, starts, commentRanges) {
  const allowances = new Map();
  const problems = [];
  for (const match of text.matchAll(/(\/\*|\/\/|<!--)[ \t]*virtari-allow\b([^\n]*)/g)) {
    if (commentRanges && !commentRanges.some(([from, to]) => match.index >= from && match.index < to)) continue;
    const { line, column } = locate(starts, match.index);
    const parsed = /^\s+(VDS\d{3})\s*:\s*(.+?)\s*$/.exec(match[2].split(/\*\/|-->/)[0]);
    const words = parsed ? parsed[2].split(/\s+/).filter((word) => /\p{L}{2,}/u.test(word)).length : 0;
    if (!parsed || !RULES[parsed[1]] || parsed[1] === "VDS090" || words < 3) {
      problems.push({ line, column, message: "virtari-allow needs exactly one rule ID and a reason of at least three words, on one line." });
      continue;
    }
    const before = text.slice(starts[line - 1], match.index);
    // A comment on its own line covers the next line; a trailing comment covers its own.
    const target = /^\s*\{?\s*$/.test(before) ? line + 1 : line;
    if (!allowances.has(target)) allowances.set(target, []);
    allowances.get(target).push({ rule: parsed[1], reason: parsed[2], line, used: false });
  }
  return { allowances, problems };
}

function scopeOf(stack) {
  const joined = stack.join(" ");
  return {
    print: /@media[^{]*\bprint\b|@page\b/i.test(joined),
    fontFace: /@font-face\b/i.test(joined),
    reducedMotion: /prefers-reduced-motion/i.test(joined),
    current: /\[(?:data-current|aria-current|data-active|aria-selected|data-state\s*=\s*["']?active)/i.test(stack[stack.length - 1] ?? ""),
    focusNotVisible: /:not\(\s*:focus-visible\s*\)/i.test(stack[stack.length - 1] ?? ""),
  };
}

function checkMediaPrelude(prelude, emitAt) {
  if (!/width/i.test(prelude)) return;
  for (const match of prelude.matchAll(/([-+]?(?:\d*\.)?\d+)(px|rem|em)\b/gi)) {
    const pixels = Number(match[1]) * (match[2].toLowerCase() === "px" ? 1 : 16);
    if (!BREAKPOINTS_PX.some((breakpoint) => pixels <= breakpoint && breakpoint - pixels <= 1)) emitAt("VDS014", `${prelude.split(/\s/)[0]} uses ${match[1]}${match[2]}, which is not a Virtari breakpoint.`);
  }
}

function scanCss(text, offset, context, emit, baseScope = []) {
  let buffer = "";
  let bufferStart = -1;
  let parens = 0;
  let quote = null;
  const stack = [...baseScope];
  const flush = () => {
    const statement = buffer.trim();
    const at = offset + Math.max(0, bufferStart);
    const emitAt = (rule, message) => emit(rule, message, at);
    if (/^@custom-media\b/i.test(statement)) checkMediaPrelude(statement, emitAt);
    else if (/^@import\b/i.test(statement)) {
      if (context.sourceOwned && /@virtari-packages\//.test(statement)) emitAt("VDS031", "Stylesheet import from the published @virtari-packages scope in a source-owned project.");
    } else if (/^@include\b/i.test(statement)) {
      const lengths = rawLengths(statement);
      const color = hasRawColor(statement, false);
      if (lengths.length) emitAt("VDS009", `A mixin argument passes the raw length ${lengths[0]}.`);
      if (color) emitAt("VDS009", `A mixin argument passes the raw color ${color}.`);
    } else {
      const colon = statement.indexOf(":");
      if (colon > 0) {
        const property = statement.slice(0, colon).trim();
        const value = statement.slice(colon + 1).trim();
        if (/^(--[\w-]+|[$@][\w-]+|-?[a-zA-Z][a-zA-Z-]*)$/.test(property) && value) {
          for (const finding of checkDeclaration(property, value, context, scopeOf(stack))) emitAt(finding.rule, finding.message);
        }
      }
    }
    buffer = "";
    bufferStart = -1;
  };
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quote) {
      buffer += character;
      if (character === "\\") buffer += text[++index] ?? "";
      else if (character === quote || character === "\n") quote = null;
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    if (character === "(") parens += 1;
    else if (character === ")") parens = Math.max(0, parens - 1);
    if (parens === 0 && character === "{") {
      const prelude = buffer.trim();
      if (/^@media\b/i.test(prelude)) checkMediaPrelude(prelude, (rule, message) => emit(rule, message, offset + Math.max(0, bufferStart)));
      stack.push(prelude);
      buffer = "";
      bufferStart = -1;
    } else if (parens === 0 && character === "}") {
      flush();
      stack.pop();
    } else if (parens === 0 && character === ";") {
      flush();
    } else {
      if (bufferStart === -1 && !/\s/.test(character)) bufferStart = index;
      buffer += character;
    }
  }
  if (buffer.trim()) flush();
}

function kebab(name) {
  return name.replace(/^(Webkit|Moz|ms|O)(?=[A-Z])/, (prefix) => `-${prefix.toLowerCase()}-`).replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/--/g, "-");
}

function splitTopLevel(text, separator) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quote) {
      if (character === "\\") index += 1;
      else if (character === quote) quote = null;
    } else if (character === '"' || character === "'" || character === "`") quote = character;
    else if ("([{".includes(character)) depth += 1;
    else if (")]}".includes(character)) depth -= 1;
    else if (character === separator && depth === 0) {
      parts.push([text.slice(start, index), start]);
      start = index + 1;
    }
  }
  parts.push([text.slice(start), start]);
  return parts;
}

const PIXEL_STYLE_PROPERTY = /^(margin|padding|inset|border|scroll-margin|scroll-padding)(-[a-z-]+)?$|^(gap|row-gap|column-gap|top|right|bottom|left|flex-basis|font-size|letter-spacing|outline-offset)$|^(min-|max-)?(width|height|inline-size|block-size)$/;

function scanStyleObject(body, offset, context, emit) {
  for (const [entry, start] of splitTopLevel(body, ",")) {
    const colon = entry.indexOf(":");
    if (colon < 0) continue;
    const key = entry.slice(0, colon).trim().replace(/^["'`]|["'`]$/g, "");
    let value = entry.slice(colon + 1).trim();
    if (!/^(--[\w-]+|[A-Za-z-]+)$/.test(key) || value.startsWith("{")) continue;
    const property = key.startsWith("--") || key.includes("-") ? key : kebab(key);
    const at = offset + start + Math.max(0, entry.search(/\S/));
    // Check every string a conditional can produce: cond ? "4px" : "8px".
    const literals = [...value.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)].map((match) => match[2].replace(/\$\{\s*([-+]?[\d.]+)\s*\}/g, "$1").replace(/\$\{[^}]*\}/g, "var(--interpolated)"));
    for (const literal of literals) for (const finding of checkDeclaration(property, literal, context)) emit(finding.rule, finding.message, at);
    value = value.replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, " ");
    for (const number of value.matchAll(/(?<![\w.$])-?(?:0x[\da-f]+|(?:\d*\.)?\d+(?:e[-+]?\d+)?)(?![\w.])/gi)) {
      const amount = Number(number[0]);
      if (property === "z-index") {
        if (![0, 1, -1].includes(amount)) emit("VDS007", `zIndex: ${number[0]} is a raw layer number.`, at);
      } else if (property === "font-weight") {
        if (amount >= 100) emit("VDS006", `fontWeight: ${number[0]} is a raw weight.`, at);
      } else if (property === "line-height") {
        emit("VDS006", `lineHeight: ${number[0]} is a raw value.`, at);
      } else if (/^outline(-width)?$/.test(property)) {
        if (amount === 0) emit("VDS024", `${key}: 0 removes the focus indicator.`, at);
      } else if (PIXEL_STYLE_PROPERTY.test(property) && amount !== 0) {
        for (const finding of checkDeclaration(property, `${amount}px`, context)) emit(finding.rule, finding.message.replace(`${amount}px`, `${number[0]} (pixels)`), at);
      }
    }
  }
}

// Scans every object literal inside an expression: ternaries, spreads, useMemo(() => ({ ... })).
function scanObjectsIn(text, from, to, context, emit) {
  let quote = null;
  for (let index = from; index < to; index += 1) {
    const character = text[index];
    if (quote) {
      if (character === "\\") index += 1;
      else if (character === quote) quote = null;
    } else if (character === '"' || character === "'" || character === "`") quote = character;
    else if (character === "{" && /^\s*(\.\.\.|["'`]?[\w-]+["'`]?\s*:)/.test(text.slice(index + 1, index + 80))) {
      const end = balanced(text, index, "{", "}");
      if (end > index && end <= to) scanStyleObject(text.slice(index + 1, end), index + 1, context, emit);
    }
  }
}

const BARE_UTILITY = /^(flex|inline-flex|grid|inline-grid|block|inline-block|hidden|container|grow|shrink|absolute|relative|fixed|sticky|static|rounded|border|shadow|truncate|uppercase|lowercase|capitalize|italic|underline|antialiased|transition|sr-only)$/;

function stringWords(content) {
  const words = [];
  const clean = content.replace(/\$\{[^}]*\}/g, (hole) => " ".repeat(hole.length));
  for (const match of clean.matchAll(/\S+/g)) words.push([match[0].replace(/[.,;:!?)\]]+$/, ""), match.index]);
  return words;
}

function foreignUtilities(words, context) {
  const candidates = words.filter(([word]) => !/vds-/.test(word) && !context.inventory.classes.has(word) && !context.appClasses.has(word) && TAILWIND_SHAPE.test(word));
  // A lone `hidden` or `container` is an ordinary word; next to `gap-4` it is Tailwind.
  return candidates.some(([word]) => !BARE_UTILITY.test(word)) ? candidates : [];
}

function scanScript(file, text, context, emit) {
  const covered = [];
  const isCovered = (offset) => covered.some(([from, to]) => offset >= from && offset < to);

  if (context.sourceOwned) for (const match of text.matchAll(/(?:from\s*|import\s*\(?\s*|require\(\s*)["']@virtari-packages\/[^"']+["']/g)) emit("VDS031", "Import from the published @virtari-packages scope in a source-owned project.", match.index);

  // Style objects: style=, css=, sx= with any expression, and the variables they name.
  const styleNames = new Set();
  for (const match of text.matchAll(/(?<![\w-])(?:style|css|sx|contentStyle|wrapperStyle)\s*=\s*\{/g)) {
    const open = match.index + match[0].length - 1;
    const end = balanced(text, open, "{", "}");
    if (end <= open) continue;
    covered.push([open, end]);
    scanObjectsIn(text, open + 1, end, context, emit);
    const name = /^\{\s*([A-Za-z_$][\w$]*)\s*\}$/.exec(text.slice(open, end + 1));
    if (name) styleNames.add(name[1]);
  }
  for (const match of text.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::\s*[\w.<>[\], |]+)?=\s*\{/g)) {
    if (!styleNames.has(match[1]) && !/^(style|styles|css|sx)$|Styles?$|Css$|Sx$/.test(match[1])) continue;
    const open = match.index + match[0].length - 1;
    const end = balanced(text, open, "{", "}");
    if (end <= open) continue;
    covered.push([open, end]);
    scanObjectsIn(text, open, end + 1, context, emit);
  }
  for (const match of text.matchAll(/\b(?:makeStyles|createStyles|StyleSheet\.create|styled(?:\.[a-zA-Z0-9]+|\([^)`]*\)))\s*\(/g)) {
    const open = match.index + match[0].length - 1;
    const end = balanced(text, open, "(", ")");
    if (end <= open) continue;
    covered.push([open, end]);
    scanObjectsIn(text, open + 1, end, context, emit);
  }
  for (const match of text.matchAll(/\bposition\s*:\s*["'`](absolute|fixed)["'`]/g)) if (!isCovered(match.index)) emit("VDS021", `position: ${match[1]} takes this box out of the layout flow.`, match.index);
  for (const match of text.matchAll(/\.style\.([a-zA-Z]+)\s*=\s*(["'`])((?:(?!\2).)*)\2/g)) {
    if (match[1] === "cssText") scanCss(match[3], match.index + match[0].indexOf(match[3]), context, emit);
    else for (const finding of checkDeclaration(kebab(match[1]), match[3], context)) emit(finding.rule, finding.message, match.index);
  }
  for (const match of text.matchAll(/\.style\.setProperty\(\s*(["'`])([\w-]+)\1\s*,\s*(["'`])((?:(?!\3).)*)\3/g)) for (const finding of checkDeclaration(match[2], match[4], context)) emit(finding.rule, finding.message, match.index);

  // CSS written inside templates: styled-components, css``, and any string shaped like a rule.
  for (const match of text.matchAll(/(?:\bstyled(?:\.[a-zA-Z0-9]+|\([^)`]*\))(?:<[^`]*?>)?(?:\.(?:attrs|withConfig)\([^`]*?\))?|\bcss|\bcreateGlobalStyle|\bkeyframes|\binjectGlobal)\s*`/g)) {
    const open = match.index + match[0].length - 1;
    const end = text.indexOf("`", open + 1);
    if (end <= open) continue;
    covered.push([open, end]);
    const css = text.slice(open + 1, end).replace(/\$\{\s*([-+]?[\d.]+|["'][^"'}]*["'])\s*\}/g, (hole, literal) => literal.replace(/["']/g, "").padEnd(hole.length)).replace(/\$\{[^}]*\}/g, (hole) => "var(--interpolated)".padEnd(hole.length));
    scanCss(stripCssComments(css, false), open + 1, context, emit);
  }
  for (const match of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    if (isCovered(match.index) || !/(^|[\s}])[.#:\w[][^{}"'`]*\{\s*[a-z-]+\s*:[^{}]+\}/.test(match[2])) continue;
    covered.push([match.index, match.index + match[0].length]);
    scanCss(stripCssComments(match[2].replace(/\$\{[^}]*\}/g, (hole) => "var(--interpolated)".padEnd(hole.length)), false), match.index + 1, context, emit);
  }

  // Class names.
  const classRanges = [];
  for (const match of text.matchAll(/(?<![\w-])(?:className|class|classList|classNames)\s*[=:]\s*(?=["'`{])/g)) {
    const start = match.index + match[0].length;
    const end = text[start] === "{" ? balanced(text, start, "{", "}") : text.indexOf(text[start], start + 1);
    if (end > start) classRanges.push([start, end + 1]);
  }
  for (const match of text.matchAll(/\b(?:cn|clsx|classNames|classnames|cx|cva|twMerge|twJoin|classList\.(?:add|toggle))\s*\(/g)) {
    const start = match.index + match[0].length - 1;
    const end = balanced(text, start, "(", ")");
    if (end > start) classRanges.push([start, end + 1]);
  }
  const inClassRange = (offset) => classRanges.some(([from, to]) => offset >= from && offset < to);
  const flagged = new Set();
  const flagForeign = (words, base) => {
    for (const [word, position] of foreignUtilities(words, context)) {
      if (flagged.has(base + position)) continue;
      flagged.add(base + position);
      emit("VDS013", `${word} is a Tailwind-style class that no stylesheet defines.`, base + position);
    }
  };
  for (const [from, to] of classRanges) {
    const words = [];
    for (const match of text.slice(from, to).matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) for (const [word, position] of stringWords(match[2])) words.push([word, match.index + 1 + position]);
    flagForeign(words, from);
  }

  for (const match of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    const content = match[2].trim();
    if (!isCovered(match.index) && (/^#(?:[0-9a-f]{8}|[0-9a-f]{6})$/i.test(content) || /^(rgba?|hsla?|oklch|oklab|lab|lch|hwb)\s*\(/i.test(content))) emit("VDS001", `The raw color ${content} is written in code.`, match.index);
    const words = stringWords(match[2]);
    for (const [word, position] of words) {
      if (!/^(?:[a-z0-9]+:)*-?vds-u-/.test(word)) continue;
      const at = match.index + 1 + position;
      context.usedUtilities.push([file, at]);
      if (/vds-u-(absolute|fixed)$/.test(word)) emit("VDS021", `${word} takes this box out of the layout flow.`, at);
      else if (/-$/.test(word)) emit("VDS012", `${word} is built by concatenation; write the full class name so it can be checked.`, at);
      else if (!context.inventory.utilities.size) emit("VDS012", `${word} is used but no Virtari utilities are installed.`, at);
      else if (!context.inventory.utilities.has(word)) {
        const hints = nearest(word, context.inventory.utilities);
        emit("VDS012", `${word} is not a generated Virtari utility.${hints.length ? ` Closest real classes: ${hints.join(", ")}.` : ""}`, at);
      }
    }
    // Class lists kept in plain variables: two or more scale-shaped Tailwind tokens.
    if (!inClassRange(match.index) && foreignUtilities(words, context).filter(([word]) => !BARE_UTILITY.test(word)).length >= 2) flagForeign(words, match.index + 1);
  }

  // Raw values handed to components as props.
  for (const match of text.matchAll(/(?<![\w-])(color|fill|stroke|bg|background|bgcolor|backgroundColor|borderColor|stopColor|floodColor)\s*=\s*\{?\s*(["'])([^"']*)\2/g)) {
    const value = match[3].trim().toLowerCase();
    if (HEX_COLOR.test(value) || COLOR_FUNCTION.test(value) || NAMED_COLORS.has(value)) emit("VDS001", `${match[1]}="${match[3]}" passes a raw color.`, match.index);
  }
  for (const match of text.matchAll(/(?<![\w-])([a-zA-Z][\w-]*)\s*=\s*\{?\s*(["'])(-?(?:\d*\.)?\d+(?:px|rem|em))\2/g)) emit(/^(width|height|size|minItemWidth|maxInlineSize|basis)$/i.test(match[1]) ? "VDS003" : "VDS002", `${match[1]}="${match[3]}" passes a raw length to a component.`, match.index);
}

const NAMED_ATTRIBUTE = /(?<![\w-])(id|aria-label|aria-labelledby|label|title)\s*=\s*(?:"[^"]+"|'[^']+'|\{[^}]+\})|\{\s*\.\.\./;
const INTERACTIVE_ELEMENT = /^(a|button|input|select|textarea|label|summary|option|details|area|video|audio|form|html|body)$/;

function tagEnd(text, start) {
  let depth = 0;
  let quote = null;
  for (let index = start + 1; index < text.length && index < start + 4000; index += 1) {
    const character = text[index];
    if (quote) {
      if (character === quote) quote = null;
    } else if (character === '"' || character === "'" || character === "`") quote = character;
    else if (character === "{") depth += 1;
    else if (character === "}") depth -= 1;
    else if (character === ">" && depth <= 0 && text[index - 1] !== "=") return index;
  }
  return -1;
}

function enclosingTag(text, offset) {
  for (let open = text.lastIndexOf("<", offset); open !== -1; open = text.lastIndexOf("<", open - 1)) {
    if (!/[A-Za-z]/.test(text[open + 1] ?? "")) continue;
    const end = tagEnd(text, open);
    return end === -1 || end > offset ? { open, tag: text.slice(open, end === -1 ? offset : end + 1), name: /^<([\w.:-]+)/.exec(text.slice(open, open + 60))?.[1] ?? "" } : null;
  }
  return null;
}

function isLabelled(text, offset) {
  const before = text.slice(Math.max(0, offset - 3000), offset);
  const opens = [...before.matchAll(/<(label|Label|(?:[A-Z]\w*)?Field|FormItem|FormControl)\b(?![^<]*\/>)/g)];
  if (!opens.length) return false;
  const last = opens[opens.length - 1];
  return !before.slice(last.index).includes(`</${last[1]}>`);
}

/* A wrapper that says nothing itself, so what stands first in it stands where it stands. */
const PLAIN_WRAPPER = /^(Tabs|TabsPanels|Stack|Col|Card|CardContent|Container|Section|div|section)$/;

/** The offset of the first element at or after `from`, looking through wrappers; -1 when words or a closing tag come first. */
function firstElement(text, from) {
  let at = from;
  for (;;) {
    at += /^(?:\s|\{\s*(?:\/\*[\s\S]*?\*\/\s*)?\}|<!--[\s\S]*?-->)*/.exec(text.slice(at, at + 4000))[0].length;
    const name = /^<([A-Za-z][\w.]*)/.exec(text.slice(at, at + 60))?.[1];
    if (!name) return -1;
    if (!PLAIN_WRAPPER.test(name)) return at;
    const end = tagEnd(text, at);
    if (end === -1 || text[end - 1] === "/") return -1;
    at = end + 1;
  }
}

/** The end of the element that opens at `start`. */
function elementEnd(text, start, name) {
  const end = tagEnd(text, start);
  if (end === -1 || text[end - 1] === "/") return end + 1;
  let depth = 1;
  for (const match of text.slice(end + 1).matchAll(new RegExp(`<(/?)${name}(?=[\\s/>])[^>]*>`, "g"))) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return end + 1 + match.index + match[0].length;
  }
  return -1;
}

/** The element whose children include the one at `offset`. */
function parentName(text, offset) {
  const open = [];
  for (const match of text.slice(0, offset).matchAll(/<(\/?)([A-Za-z][\w.]*)(?=[\s/>])/g)) {
    if (match[1]) { const at = open.lastIndexOf(match[2]); if (at !== -1) open.length = at; continue; }
    const end = tagEnd(text, match.index);
    if (end !== -1 && end < offset && text[end - 1] !== "/") open.push(match[2]);
  }
  return open.pop();
}

/* A row of tabs directly above another: either next to each other in a column, or the second one first in a tab's panel. */
function scanStackedSelectors(text, emit) {
  const selector = /^<(SegmentedControl|TabsList)(?=[\s/>])/;
  const upright = (at) => /\borientation\s*=\s*\{?\s*["']vertical/.test(text.slice(at, tagEnd(text, at) + 1));
  const found = new Set();
  for (const match of text.matchAll(/<(SegmentedControl|TabsList|TabsContent)(?=[\s/>])/g)) {
    const panel = match[1] === "TabsContent";
    const root = enclosingTabs(text, match.index);
    if (upright(match.index) || (match[1] !== "SegmentedControl" && root !== -1 && upright(root))) continue;
    const from = panel ? tagEnd(text, match.index) + 1 : elementEnd(text, match.index, match[1]);
    if (from <= 0) continue;
    const next = firstElement(text, from);
    if (next === -1 || found.has(next) || !selector.test(text.slice(next, next + 40)) || upright(next)) continue;
    if (!panel && /^(Cluster|Row|Toolbar)$/.test(parentName(text, match.index) ?? "")) continue;
    found.add(next);
    emit("VDS026", `<${selector.exec(text.slice(next, next + 40))[1]}> stands directly under ${panel ? "the tabs of its panel" : `another <${match[1]}>`}.`, next);
  }
}

/* Controls that size the icons in their props and children. A NavItem's children may be a whole submenu, so only its props are read. */
const ICON_CONTROL = /<(Button|IconButton|Toggle|TabsTrigger|SegmentedControlItem|Chip|ChipIcon|Badge|NavIcon|NavItem|InputIcon|InputField|DropdownMenuItem|DropdownMenuSubTrigger|CommandInput|CommandItem|SelectItem|BottomNavItem|Heading|Text|Label|CardTitle|DialogTitle|DrawerTitle|FieldsetLegend|AccordionTrigger|AlertIcon|BreadcrumbLink|BreadcrumbPage|StepperIndicator|TimelineIndicator|CheckboxCard|Kbd)(?=[\s/>])/g;
const ICON_CONTROL_PROPS_ONLY = /^(NavItem|InputField|CommandInput|BottomNavItem|CheckboxCard)$/;

/** A tag without the props that hold other elements. */
function ownAttributes(tag) {
  let result = "";
  for (let index = 0; index < tag.length; index += 1) {
    const end = tag[index] === "{" ? balanced(tag, index, "{", "}") : -1;
    if (end === -1) { result += tag[index]; continue; }
    const value = tag.slice(index, end + 1);
    result += /<[A-Za-z]/.test(value) ? blank(value) : value;
    index = end;
  }
  return result;
}

/* `<IconPlus size={16} />` in a control stays at 16px whatever the size of the control, so it no longer fits the text. */
function scanSizedIcons(text, emit) {
  const found = new Set();
  for (const control of text.matchAll(ICON_CONTROL)) {
    const end = ICON_CONTROL_PROPS_ONLY.test(control[1]) ? tagEnd(text, control.index) : elementEnd(text, control.index, control[1]);
    const from = control.index + control[0].length;
    for (const icon of text.slice(from, end === -1 ? from : end).matchAll(/<([A-Za-z][\w.]*)(?=[\s/>])/g)) {
      const at = from + icon.index;
      const close = tagEnd(text, at);
      if (close === -1 || found.has(at) || /^Icon(Button|Provider)$/.test(icon[1])) continue;
      // Elements inside its own props are looked at by themselves.
      const tag = ownAttributes(text.slice(at, close + 1));
      const named = /^(svg|Icon.*|[A-Z].*Icon|[A-Z].*Glyph)$/.test(icon[1]) && !/^(Chip|Nav|Input)Icon$/.test(icon[1]);
      // An icon of another library has any name; a size in plain numbers gives it away.
      const other = /^[A-Z]/.test(icon[1]) && text[close - 1] === "/" && /(?<![\w-])size\s*=\s*\{\s*[\d.]+\s*\}/.test(tag);
      const sized = /(?<![\w-])(size|width|height)\s*=\s*(?:"[^"]*"|'[^']*'|\{[^}]*\})/.exec(tag) ?? /(?<![\w-])(?:width|height|inlineSize|blockSize|fontSize)\s*:\s*[^,}]+/.exec(tag);
      if (!sized || !(named || other)) continue;
      found.add(at);
      emit("VDS033", `<${icon[1]}> in <${control[1]}> has a size of its own (${sized[0].replace(/\s+/g, " ").trim()}).`, at);
    }
  }
  // A row of an icon and a text is what the text's own section is for.
  for (const row of text.matchAll(/<Cluster(?=[\s>])/g)) {
    const open = tagEnd(text, row.index);
    const icon = open === -1 ? null : /^\s*<(Icon[A-Za-z0-9]*)(?=[\s/>])/.exec(text.slice(open + 1));
    if (!icon || /^Icon(Button|Provider)$/.test(icon[1])) continue;
    const at = open + 1 + icon[0].lastIndexOf("<");
    const close = tagEnd(text, at);
    const beside = close === -1 ? null : /^\s*<(Heading|Text)(?=[\s>])/.exec(text.slice(close + 1));
    const sized = /(?<![\w-])size\s*=\s*(?:"[^"]*"|\{[^}]*\})/.exec(ownAttributes(text.slice(at, close + 1)));
    if (!beside || !sized || found.has(at)) continue;
    found.add(at);
    emit("VDS033", `<${icon[1]}> beside <${beside[1]}> has a size of its own (${sized[0]}); write it as the leftSection of the ${beside[1]}.`, at);
  }
}

function enclosingTabs(text, offset) {
  const opens = [...text.slice(0, offset).matchAll(/<(\/?)Tabs(?=[\s>])/g)];
  let depth = 0;
  for (const match of opens.reverse()) {
    if (match[1]) depth += 1;
    else if (depth === 0) return match.index;
    else depth -= 1;
  }
  return -1;
}

function scanMarkup(file, text, context, emit, withBlocks) {
  scanStackedSelectors(text, emit);
  scanSizedIcons(text, emit);
  const html = file.extension === ".html" || file.extension === ".htm";
  for (const match of text.matchAll(new RegExp("(?<![\"'`\\w])<(button|input|select|textarea|dialog|table|hr)(?=[\\s/>])", html ? "gi" : "g"))) {
    const end = tagEnd(text, match.index);
    const tag = text.slice(match.index, end === -1 ? match.index + 200 : end);
    const element = match[1].toLowerCase();
    if (element === "input" && /(?<![\w-])type\s*=\s*\{?\s*["']?hidden\b/i.test(tag)) continue;
    emit("VDS030", `Raw <${element}> element; use ${RAW_ELEMENTS[element]}.`, match.index);
  }
  for (const match of text.matchAll(/(?<![\w-])data-surface-style\s*=\s*\{?\s*(["'])([^"']*)\1/g)) {
    const owner = enclosingTag(text, match.index);
    const known = context.inventory.surfaceStyles;
    if (context.inventory.tokens.size && !known.has(match[2])) emit("VDS025", `data-surface-style="${match[2]}" is not an installed mode. Installed: ${[...known].sort().join(", ")}. Add one with \`virtari add surface-<mode>\`.`, match.index);
    else if (owner && /^(Card\w*|Input\w*|Textarea|Select\w*|Button\w*|Badge|Chip|Alert|Table\w*|DataTable|Checkbox\w*|Switch|Toggle|input|button|select|textarea|td|tr|li)$/.test(owner.name)) emit("VDS025", `data-surface-style is set on a single <${owner.name}>; a mode belongs to the app or a large region.`, match.index);
  }
  for (const match of text.matchAll(/\bcreateElement\(\s*["'](button|input|select|textarea|dialog|table|hr)["']|(?<![\w-])as\s*=\s*\{?\s*["'](button|input|select|textarea)["']|<motion\.(button|input|select|textarea)\b/g)) {
    const element = match[1] ?? match[2] ?? match[3];
    emit("VDS030", `Raw <${element}> created indirectly; use ${RAW_ELEMENTS[element]}.`, match.index);
  }
  for (const match of text.matchAll(/(?<![\w-])role\s*=\s*\{?\s*["'](button|link|checkbox|switch|tab|menuitem|radio|slider|textbox|combobox)["']/g)) {
    const owner = enclosingTag(text, match.index);
    if (owner && /^[a-z]/.test(owner.name)) emit("VDS030", `role="${match[1]}" on a <${owner.name}>; use the Virtari component, which already has the role, focus and keyboard behaviour.`, match.index);
  }
  for (const match of text.matchAll(/(?<![\w-])(onClick|onMouseDown|onPointerDown|onDoubleClick|onclick|on:click|@click|v-on:click)\s*=/g)) {
    const owner = enclosingTag(text, match.index);
    if (!owner || !/^[a-z][a-z0-9]*$/.test(owner.name) || INTERACTIVE_ELEMENT.test(owner.name)) continue;
    if (/(?<![\w-])role\s*=\s*\{?\s*["'](option|row|gridcell|treeitem|presentation|none)["']/.test(owner.tag)) continue;
    emit("VDS030", `Click handler on a <${owner.name}>; use Button (or a link) so it is focusable and keyboard-operable.`, match.index);
  }
  for (const match of text.matchAll(/<(Slider|Progress|Switch|Checkbox|PhoneInput|TagInput|NumberInput|OtpInput|PasswordInput|Input|Textarea|SelectTrigger|ColorPicker|DatePicker|RadioGroup|FileUpload|SegmentedControl)(?=[\s/>])/g)) {
    const end = tagEnd(text, match.index);
    const tag = text.slice(match.index, end === -1 ? match.index + 400 : end + 1);
    if (NAMED_ATTRIBUTE.test(tag) || /(?<![\w-])type\s*=\s*\{?\s*["']hidden\b/.test(tag) || isLabelled(text, match.index)) continue;
    emit("VDS032", `<${match[1]}> has no accessible name (no id for a Label, wrapping label or Field, aria-label or aria-labelledby).`, match.index);
  }
  for (const match of text.matchAll(/<(Button|IconButton|Toggle|CopyButton)(?=[\s/>])/g)) {
    const end = tagEnd(text, match.index);
    if (end === -1) continue;
    const tag = text.slice(match.index, end + 1);
    if (/(?<![\w-])(aria-label|aria-labelledby|title)\s*=\s*(?:"[^"]+"|'[^']+'|\{[^}]+\})|\{\s*\.\.\./.test(tag)) continue;
    const flagsIcon = /(?<![\w-])iconOnly\b/.test(tag) || match[1] === "IconButton";
    if (text[end - 1] === "/") {
      if (flagsIcon) emit("VDS032", `Icon-only <${match[1]}> has no aria-label.`, match.index);
      continue;
    }
    let depth = 1;
    let close = -1;
    for (const inner of text.slice(end + 1).matchAll(new RegExp(`<(/?)${match[1]}(?=[\\s/>])`, "g"))) {
      depth += inner[1] ? -1 : 1;
      if (depth === 0) {
        close = end + 1 + inner.index;
        break;
      }
    }
    if (close === -1) continue;
    const children = text.slice(end + 1, close);
    const wording = children.replace(/\{\s*<[\s\S]*?>\s*\}/g, "").replace(/<[^>]*>/g, "").trim();
    if (flagsIcon || wording === "") emit("VDS032", `${children.trim() === "" ? "Empty" : "Icon-only"} <${match[1]}> has no aria-label.`, match.index);
  }
  if (!withBlocks) return;
  for (const match of text.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)) scanCss(stripCssComments(match[2], /lang\s*=\s*["']?(scss|less)/i.test(match[1])), match.index + match[0].indexOf(match[2]), context, emit);
  for (const match of text.matchAll(/(?<![\w:.-])style\s*=\s*(["'])((?:(?!\1)[\s\S])*)\1/gi)) scanCss(match[2].replace(/\{[^}]*\}/g, (hole) => "var(--interpolated)".padEnd(hole.length)), match.index + match[0].indexOf(match[2]), context, emit);
  for (const match of text.matchAll(/(?<![\w:.-])style\s*=\s*([^\s"'>{][^\s>]*)/gi)) scanCss(match[1], match.index + match[0].indexOf(match[1]), context, emit);
  for (const match of text.matchAll(/(?:v-bind:|:)style\s*=\s*(["'])((?:(?!\1)[\s\S])*)\1/g)) scanObjectsIn(match[2], 0, match[2].length, context, (rule, message) => emit(rule, message, match.index));
  for (const match of text.matchAll(/(?<![\w-])style:([\w-]+)\s*=\s*(["'])((?:(?!\2).)*)\2/g)) for (const finding of checkDeclaration(match[1], match[3], context)) emit(finding.rule, finding.message, match.index);
  for (const match of text.matchAll(/(?<![\w:.-])class\s*=\s*(["'])((?:(?!\1)[\s\S])*)\1/gi)) {
    const words = stringWords(match[2]);
    const base = match.index + match[0].indexOf(match[2]);
    for (const [word, position] of words) {
      if (!/^(?:[a-z0-9]+:)*-?vds-u-/.test(word)) continue;
      context.usedUtilities.push([file, base + position]);
      if (/vds-u-(absolute|fixed)$/.test(word)) emit("VDS021", `${word} takes this box out of the layout flow.`, base + position);
      else if (!context.inventory.utilities.has(word)) emit("VDS012", `${word} is not a generated Virtari utility.`, base + position);
    }
    for (const [word, position] of foreignUtilities(words, context)) emit("VDS013", `${word} is a Tailwind-style class that no stylesheet defines.`, base + position);
  }
}

/* ── Project ─────────────────────────────────────────────────────────────── */

function readJsonIfPresent(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function isInside(child, parent) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

export function runCheck({ cwd = process.cwd(), paths = [], inventory: inventoryDirectories = [], ignore = [], allow = true } = {}) {
  const root = path.resolve(cwd);
  const config = readJsonIfPresent(path.join(root, "virtari.json"));
  const manifest = readJsonIfPresent(path.join(root, "package.json")) ?? {};
  const target = config?.target ? path.resolve(root, config.target) : null;
  const notices = [];

  const inventoryRoots = inventoryDirectories.map((directory) => path.resolve(root, directory));
  if (!inventoryRoots.length) {
    if (target && existsSync(target)) inventoryRoots.push(target);
    const packages = path.join(root, "node_modules", "@virtari-packages");
    if (existsSync(packages)) for (const name of readdirSync(packages)) for (const folder of ["dist", "src"]) if (existsSync(path.join(packages, name, folder))) inventoryRoots.push(path.join(packages, name, folder));
  }
  const inventory = readInventory(inventoryRoots);
  if (!inventory.tokens.size) notices.push("No installed Virtari source was found (virtari.json target or node_modules/@virtari-packages), so unknown-token and unknown-utility checks could not run. Pass --inventory <directory>.");

  // The installed skills hold example code for other projects, wherever virtari.json puts them.
  const skills = typeof config?.skills?.directory === "string" ? [path.resolve(root, config.skills.directory)] : [];
  const ignored = [...ignore.map((entry) => path.resolve(root, entry)), ...inventoryRoots.filter((directory) => isInside(directory, root)), ...skills];
  const files = [];
  const visit = (absolute, explicit = false) => {
    const extension = path.extname(absolute);
    const style = STYLE_EXTENSIONS.has(extension);
    let reason = null;
    if (!style && !SCRIPT_EXTENSIONS.has(extension) && !MARKUP_EXTENSIONS.has(extension)) reason = "is not a file type the check reads";
    else if (!style && /\.d\.[cm]?ts$|\.config\.[cm]?[jt]s$|\.(test|spec)\.[cm]?[jt]sx?$/.test(absolute)) reason = "is a declaration, config or test file";
    else if (ignored.some((entry) => isInside(absolute, entry))) reason = "is ignored or part of the installed Virtari source";
    if (reason) {
      if (explicit) notices.push(`${toPosix(path.relative(root, absolute))} was not checked: it ${reason}.`);
      return;
    }
    files.push(absolute);
  };
  for (const entry of paths.length ? paths : ["."]) {
    const absolute = path.resolve(root, entry);
    if (!existsSync(absolute)) throw Object.assign(new Error(`Path not found: ${entry}`), { isUserError: true });
    if (statSync(absolute).isDirectory()) walk(absolute, visit, absolute === root ? new Set([...SKIP_DIRECTORIES, ...ROOT_SKIP_DIRECTORIES]) : SKIP_DIRECTORIES, SKIP_DIRECTORIES);
    else visit(absolute, true);
  }
  files.sort();
  if (!files.length) notices.push("No files were checked. Pass the directory that holds the application code.");

  const loaded = files.map((absolute) => ({ absolute, relative: toPosix(path.relative(root, absolute)), extension: path.extname(absolute), text: readFileSync(absolute, "utf8") }));
  const { findings, allowed, context, emitters } = scanLoaded(loaded, inventory, { sourceOwned: Boolean(config?.target), allow });
  if (context.usedUtilities.length && context.sourceOwned && inventory.utilities.size && !loaded.some((file) => /utilities\/index\.css|@virtari-packages\/utilities/.test(file.text))) {
    const [file, offset] = context.usedUtilities[0];
    emitters.get(file)("VDS012", `vds-u-* classes are used, but the utilities stylesheet is never imported. Import "${toPosix(path.relative(root, target))}/styles/utilities/index.css" once at the application entry, after the base stylesheet.`, offset);
  }
  findings.sort(byPosition);
  return { ok: findings.length === 0, files: loaded.length, findings, allowed, notices, inventory: { tokens: inventory.tokens.size, utilities: inventory.utilities.size } };
}

const byPosition = (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.column - b.column || a.rule.localeCompare(b.rule);

/**
 * Check source text that is already in memory. Used by tools that hold code
 * but no project on disk; `inventory` comes from inventoryFromStyles.
 */
export function checkSources({ files = [], inventory, sourceOwned = false, allow = true } = {}) {
  const notices = [];
  const loaded = [];
  for (const file of files) {
    const relative = toPosix(String(file.path));
    const extension = path.posix.extname(relative);
    if (!STYLE_EXTENSIONS.has(extension) && !SCRIPT_EXTENSIONS.has(extension) && !MARKUP_EXTENSIONS.has(extension)) notices.push(`${relative} was not checked: it is not a file type the check reads.`);
    else loaded.push({ relative, extension, text: String(file.text) });
  }
  if (!inventory?.tokens.size) notices.push("The inventory holds no tokens, so unknown-token and unknown-utility checks could not run.");
  const { findings, allowed } = scanLoaded(loaded, inventory, { sourceOwned, allow });
  findings.sort(byPosition);
  return { ok: findings.length === 0, files: loaded.length, findings, allowed, notices, inventory: { tokens: inventory.tokens.size, utilities: inventory.utilities.size } };
}

function scanLoaded(loaded, inventory, { sourceOwned, allow }) {
  const appClasses = new Set();
  for (const { extension, text } of loaded) {
    if (STYLE_EXTENSIONS.has(extension)) for (const match of stripCssComments(text, extension === ".scss" || extension === ".less").matchAll(/\.((?:\\.|[a-zA-Z0-9_-])+)(?=[^;{}]*\{)/g)) appClasses.add(match[1].replace(/\\(.)/g, "$1"));
  }
  const context = { inventory, scale: spacingScale(inventory), appClasses, sourceOwned, usedUtilities: [] };
  const findings = [];
  const allowed = [];
  const emitters = new Map();
  for (const file of loaded) {
    const starts = lineStarts(file.text);
    const script = SCRIPT_EXTENSIONS.has(file.extension);
    const masked = script ? maskScript(file.text) : null;
    const { allowances, problems } = collectAllowances(file.text, starts, masked?.comments);
    const seen = new Set();
    const emit = (rule, message, offset) => {
      const position = locate(starts, Math.max(0, offset));
      const key = `${rule}:${position.line}:${position.column}:${message}`;
      if (seen.has(key)) return;
      seen.add(key);
      const allowance = allow && rule !== "VDS090" ? (allowances.get(position.line) ?? []).find((entry) => entry.rule === rule && !entry.used) : null;
      const record = { file: file.relative, line: position.line, column: position.column, rule, name: RULES[rule].name, message, fix: RULES[rule].fix };
      if (allowance) {
        allowance.used = true;
        allowed.push({ ...record, reason: allowance.reason });
      } else findings.push(record);
    };
    emitters.set(file, emit);
    for (const problem of problems) emit("VDS090", problem.message, starts[problem.line - 1] + problem.column - 1);
    if (STYLE_EXTENSIONS.has(file.extension)) scanCss(stripCssComments(file.text, file.extension === ".scss" || file.extension === ".less"), 0, context, emit);
    else if (script) {
      scanScript(file, masked.code, context, emit);
      if (!/\.[cm]?ts$|\.[cm]js$/.test(file.extension)) scanMarkup(file, masked.code, context, emit, false);
      else scanMarkup({ ...file, extension: ".ts" }, masked.code.replace(/<(?=[A-Z])/g, " "), context, emit, false);
    } else {
      const text = file.text.replace(/<!--[\s\S]*?-->/g, blank);
      scanMarkup(file, text, context, emit, true);
      if (!/^\.html?$/.test(file.extension)) scanScript(file, text, context, emit);
    }
    if (allow) for (const entries of allowances.values()) for (const entry of entries) if (!entry.used) emit("VDS090", `This virtari-allow ${entry.rule} comment matches no ${entry.rule} finding on the line it covers. It must be a one-line comment directly above that line; otherwise remove it.`, starts[entry.line - 1]);
  }
  return { findings, allowed, context, emitters };
}

const HELP = `Virtari design-rule check

Usage:
  virtari check [path...] [--cwd <dir>] [--inventory <dir>]... [--ignore <path>]... [--no-allow] [--json] [--rules] [--platform web|react-native]

Scans application CSS, JSX/TSX and markup for values and patterns that break
the Virtari design rules (docs/design-rules.md). The installed Virtari source
is the inventory of valid --vds-* tokens and vds-u-* utilities and is not
itself scanned. Exits 1 when any finding remains.

A React Native project has its own rules (VDN), which the web rules cannot
judge. There the command runs the checker that "virtari add virtari-ai"
installs, with the same options. The project is recognized by that checker,
or by a react-native or expo dependency when no web stylesheet is installed.

  --platform <name>  web or react-native, when the project is recognized wrongly.
  --inventory <dir>  Read tokens and utilities from this directory instead of
                     the virtari.json target or node_modules/@virtari-packages.
  --ignore <path>    Skip a file or directory. Repeatable.
  --no-allow         Ignore virtari-allow comments (for audits).
  --rules            Print every rule ID with its fix and exit.
  --json             Machine-readable output.

Exception syntax, on the same line or the line above:
  /* virtari-allow VDS021: tooltip arrow is anchored to its own trigger */
One comment, one rule ID, one finding, and a reason of at least three words.`;

const NATIVE_CHECKER = "ai/virtari-native-check.mjs";

/**
 * "react-native" when the project is a Virtari Native one, otherwise "web". The
 * installed native checker decides; without it, and without a web stylesheet or
 * web packages, a react-native or expo dependency does.
 */
export function projectPlatform(cwd = process.cwd()) {
  const root = path.resolve(cwd);
  const target = path.resolve(root, readJsonIfPresent(path.join(root, "virtari.json"))?.target ?? "src/virtari");
  if (existsSync(path.join(target, NATIVE_CHECKER))) return "react-native";
  if (existsSync(path.join(target, "styles", "index.css")) || existsSync(path.join(root, "node_modules", "@virtari-packages", "tokens"))) return "web";
  const manifest = readJsonIfPresent(path.join(root, "package.json")) ?? {};
  const dependencies = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies };
  return "react-native" in dependencies || "expo" in dependencies ? "react-native" : "web";
}

export function runCli(argv) {
  const options = { cwd: process.cwd(), paths: [], inventory: [], ignore: [], allow: true, json: false };
  const forwarded = [];
  let platform = null;
  let help = false;
  let rules = false;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--cwd" || argument === "--inventory" || argument === "--ignore" || argument === "--platform") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw Object.assign(new Error(`${argument} requires a value.`), { isUserError: true });
      index += 1;
      if (argument === "--platform") {
        if (value !== "web" && value !== "react-native") throw Object.assign(new Error(`Unknown platform: ${value}. Use web or react-native.`), { isUserError: true });
        platform = value;
        continue;
      }
      if (argument === "--cwd") options.cwd = value;
      else options[argument.slice(2)].push(value);
      forwarded.push(argument, value);
      continue;
    }
    if (argument === "--no-allow") options.allow = false;
    else if (argument === "--json") options.json = true;
    else if (argument === "--help" || argument === "-h") help = true;
    else if (argument === "--rules") rules = true;
    else if (argument.startsWith("--")) throw Object.assign(new Error(`Unknown option: ${argument}`), { isUserError: true });
    else options.paths.push(argument);
    forwarded.push(argument);
  }
  if (help) return console.log(HELP);
  if ((platform ?? projectPlatform(options.cwd)) === "react-native") {
    // The web rules read CSS values and elements, so on React Native code they
    // would report what is correct there and miss what is wrong.
    const root = path.resolve(options.cwd);
    const checker = path.resolve(root, readJsonIfPresent(path.join(root, "virtari.json"))?.target ?? "src/virtari", NATIVE_CHECKER);
    if (existsSync(checker)) {
      const outcome = spawnSync(process.execPath, [checker, ...forwarded], { stdio: "inherit" });
      process.exitCode = outcome.status ?? 1;
      return;
    }
    if (!rules) {
      console.error(`This is a React Native project, and the web rules of virtari check do not apply to it, so nothing was checked.\nInstall the Virtari Native rule checker with "npx virtari add virtari-ai" (from the Virtari Native registry), then run virtari check again.\nPass --platform web if this project is a web project.`);
      process.exitCode = 1;
      return;
    }
  }
  if (rules) {
    for (const [id, rule] of Object.entries(RULES)) console.log(`${id}  ${rule.name}\n        ${rule.fix}`);
    return;
  }
  const result = runCheck(options);
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const notice of result.notices) console.log(`note   ${notice}`);
    let previous = null;
    for (const finding of result.findings) {
      if (finding.file !== previous) console.log(`\n${finding.file}`);
      previous = finding.file;
      console.log(`  ${finding.line}:${finding.column}  ${finding.rule} ${finding.name}  ${finding.message}`);
    }
    const used = [...new Set(result.findings.map((finding) => finding.rule))].sort();
    if (used.length) {
      console.log("\nHow to fix:");
      for (const rule of used) console.log(`  ${rule}  ${RULES[rule].fix}`);
    }
    for (const entry of result.allowed) console.log(`allowed  ${entry.file}:${entry.line}  ${entry.rule}  ${entry.reason}`);
    console.log(`\n${result.ok ? "Virtari check passed" : `Virtari check failed: ${result.findings.length} finding${result.findings.length === 1 ? "" : "s"}`} in ${result.files} files (${result.allowed.length} allowed exception${result.allowed.length === 1 ? "" : "s"}; inventory: ${result.inventory.tokens} tokens, ${result.inventory.utilities} utilities).`);
  }
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.isUserError ? error.message : error.stack ?? error.message);
    process.exitCode = 1;
  }
}
