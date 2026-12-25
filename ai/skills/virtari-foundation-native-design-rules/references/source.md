## native/docs/design-rules.md

Read [design-rules.md](../../virtari-react-native/references/design-rules.md). It is kept once, in the `virtari-react-native` skill.

## native/scripts/virtari-native-check.mjs

```tsx
#!/usr/bin/env node
// Virtari Native design-rule checker. One file, so an app can copy it. It needs
// only the project's own `typescript`, which every Expo TypeScript app has.
// Every rule is documented under the same ID in docs/design-rules.md, and
// scripts/tests/design-rules.test.mjs keeps both in step.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

/* Numbers match the web checker (VDS) where the rule is the same. */
export const RULES = {
  VDN001: { name: "raw-color", fix: "Use a semantic color role such as theme.color.text, theme.color.surfaceContainer or theme.color.border, or a tone or color prop. Never write hex, rgb(), hsl(), a named color or PlatformColor. To rebrand, pass createBrand() or role overrides to colors on VirtariProvider." },
  VDN002: { name: "raw-spacing", fix: "Use a spacing role (theme.spacing.stackGap, theme.spacing.surfacePaddingInline, ...), a theme.space[...] step, or the gap prop of a layout component." },
  VDN003: { name: "raw-size", fix: "Use theme.size.* for control heights, theme.layout.* for widths, a size prop, a percentage or flex, or let content size the box." },
  VDN004: { name: "raw-radius", fix: "Use a radius role such as theme.radius.control, theme.radius.button, theme.radius.card or theme.radius.full." },
  VDN005: { name: "raw-shadow", fix: "Use Surface, which casts the right shadow for the surface mode, or boxShadow with theme.elevation.flat|resting|raised|floating|modal. Do not use shadowOffset, shadowOpacity, shadowRadius or elevation." },
  VDN006: { name: "raw-typography", fix: "Use Text and Heading with their size, weight and leading props, or theme.type(\"sm\", \"medium\")." },
  VDN007: { name: "raw-z-index", fix: "Use a layer role: theme.layer.docked|sticky|banner|overlay|modal|dropdown|popover|toast|tooltip. Only 0, 1 and -1 may be written literally." },
  VDN008: { name: "raw-motion", fix: "Use springTo(value, \"settle\", reduced) for movement and fadeTo(value, \"fast\") for opacity and color, from native-utils. Do not write durations, delays, easings or spring numbers, and do not loop: Spinner, Skeleton and Progress already do." },
  VDN010: { name: "unknown-token", fix: "This name does not exist in the installed Virtari theme. Pick a real one from the token tables; do not guess names." },
  VDN014: { name: "unknown-breakpoint", fix: "Compare the window width with theme.breakpoint.sm|md|lg|xl|2xl (640, 768, 1024, 1280, 1536) only." },
  VDN015: { name: "primitive-color", fix: "Use a semantic role (theme.color.text, theme.color.surface*, theme.color.{intent}Bg|Solid|Text, theme.color.border{Intent}, theme.color.on{Intent}) instead of theme.palette or a numbered step. Steps exist to be themed, not consumed." },
  VDN020: { name: "physical-direction", fix: "Use start and end so the layout survives right-to-left: marginStart, paddingEnd, start, end, borderStartWidth, borderTopStartRadius, and align=\"start\" on Text." },
  VDN021: { name: "out-of-flow", fix: "Do not position application content with absolute or StyleSheet.absoluteFill; it is the main cause of overlapping components. Use Stack, Cluster, Row, Grid or the overlay components (Dialog, Drawer, Popover, Tooltip, Toast), which position themselves. A corner badge goes at the end of a Cluster with justify between in the card header." },
  VDN022: { name: "displaced-box", fix: "Do not move a box out of its layout slot with a negative margin, a negative inset or a fixed translate. Change the gap or padding role on the parent instead." },
  VDN025: { name: "surface-mode", fix: "Set surfaceStyle once, to a mode object such as {bordered}, on VirtariProvider or on a ThemeScope around a large region. Never set it for a single card, field or control, and never mix modes between sibling surfaces." },
  VDN026: { name: "own-glass", fix: "Glass comes from Surface and from the components that use it. Pass a glass mode to VirtariProvider, such as surfaceStyle={glass} from native-surface-glass; never draw a BlurView, a GlassView or a backdropFilter in application code." },
  VDN027: { name: "stacked-selectors", fix: "Keep one tab-like selector and show the second level another way: the items together, headings on one screen, a Select in the panel's header, or a screen of its own. The main parts of an app go in BottomNav." },
  VDN030: { name: "raw-element", fix: "Use the Virtari component instead of the React Native one, a role attribute or a press handler on a non-interactive element." },
  VDN031: { name: "package-import", fix: "This project owns its Virtari source. Import from the local target named in virtari.json, not from the published @virtari-packages scope." },
  VDN032: { name: "unnamed-control", fix: "Give the control an accessible name: a Field or *Field component with a label around it, or a non-empty accessibilityLabel. A placeholder is not a name. Icon-only buttons always need accessibilityLabel." },
  VDN033: { name: "text-scaling-off", fix: "Never turn off or cap text scaling below 2. Let the box grow: minHeight instead of height, and rows that wrap." },
  VDN034: { name: "fixed-text-box", fix: "Never give a box that holds text a fixed height. Use minHeight with a size role, so the box grows when text wraps or the person enlarges it." },
  VDN035: { name: "icon-index-import", fix: "Import each icon by itself: import IconCheck from \"@tabler/icons-react-native/IconCheck\". The package index loads thousands of icons." },
  VDN036: { name: "bare-text", fix: "React Native crashes on text outside a text component. Wrap it in Text or Heading." },
  VDN037: { name: "hand-sized-icon", fix: "Remove size from the icon: <Icon icon={IconPlus} />. Beside a text, give it to the text: <Heading leftSection={<Icon icon={IconPlus} />}>. The component sizes its icons to fit its text. For a larger icon, choose a larger size of the component." },
  VDN090: { name: "allow-without-reason", fix: "Write the exception as a one-line comment directly above the line: `virtari-allow VDN0NN: <why this case cannot follow the rule>`, with one rule ID and a reason of at least three words. One comment waives one finding." },
};

/* What to use instead of each React Native export. */
const RAW_ELEMENTS = {
  Text: "Text or Heading from native-text",
  TextInput: "Input, Textarea, NumberInput, PasswordInput or OtpInput",
  Pressable: "Button, Toggle, an interactive Card, or Pressable from native-primitives",
  Switch: "Switch from native-switch",
  Modal: "Dialog, AlertDialog or Drawer",
  Button: "Button from native-button",
  Alert: "AlertDialog for a question, or a toast for a message",
  ActivityIndicator: "Spinner from native-spinner, or loading on Button",
  SafeAreaView: "SafeAreaView from react-native-safe-area-context",
};
const rawElement = (name) => RAW_ELEMENTS[name] ?? (/^Touchable/.test(name) ? RAW_ELEMENTS.Pressable : null);

const SKIP_DIRECTORIES = new Set(["node_modules", ".git", ".expo", ".turbo", ".cache", ".agents", ".virtari", ".claude", ".cursor", ".github", "__tests__", "__mocks__"]);
// Native projects and build output sit at the project root only; `src/ios` may be a route.
const ROOT_SKIP_DIRECTORIES = new Set(["ios", "android", "dist", "build", "web-build", "coverage"]);
const EXTENSIONS = new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".cjs", ".mts", ".cts"]);

const NAMED_COLORS = new Set("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(" "));

const COLOR_PROPERTY = /^(color|backgroundColor|tintColor|overlayColor|border\w*Color|outlineColor|textDecorationColor|experimental_backgroundImage|backgroundImage)$/;
const SPACING_PROPERTY = /^(margin|padding)(Top|Bottom|Left|Right|Start|End|Horizontal|Vertical|Block|Inline|BlockStart|BlockEnd|InlineStart|InlineEnd)?$|^(gap|rowGap|columnGap|top|bottom|left|right|start|end)$|^inset(Block|Inline)?(Start|End)?$/;
const INSET_PROPERTY = /^(top|bottom|left|right|start|end)$|^inset/;
const SIZE_PROPERTY = /^(min|max)?(Width|Height)$|^(width|height|flexBasis)$/;
const RADIUS_PROPERTY = /^border\w*Radius$/;
const SHADOW_PROPERTY = /^(boxShadow|elevation|filter|shadow(Color|Offset|Opacity|Radius)|textShadow(Color|Offset|Radius))$/;
const TYPE_PROPERTY = /^(fontSize|lineHeight|letterSpacing|fontWeight|fontFamily)$/;
const STROKE_PROPERTY = /^(border\w*|outline)Width$/;
const MOTION_PROPERTY = /^(transition|animation)(Duration|Delay|TimingFunction)$/;
const PHYSICAL_PROPERTY = /^(left|right)$|^(margin|padding)(Left|Right)$|^border(Left|Right)(Width|Color)$|^border(Top|Bottom)(Left|Right)Radius$/;
const COLOR_PROP = /^(color|fill|stroke|backgroundColor|tintColor|\w+Color)$/;
/* Controls that size the icons in their props and children. Only the props are read where the children may be anything. */
const ICON_CONTROLS = /^(Button|IconButton|Toggle|ToggleGroupItem|TabsTrigger|SegmentedControlItem|Chip|ChipIcon|Badge|NavIcon|NavItem|InputIcon|DropdownMenuItem|SelectItem|BottomNavItem|Heading|Text|CardTitle|AlertIcon|StepperIndicator|TimelineIndicator|Kbd)$/;
const ICON_CONTROLS_PROPS_ONLY = /^(NavItem|BottomNavItem)$/;
const STYLE_PROP = /^style$|Style$/;
const HEX_COLOR = /^#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})$/i;
const COLOR_FUNCTION = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/i;
const SCROLLERS = /^(ScrollView|FlatList|SectionList|VirtualizedList|FlashList|ScrollArea|KeyboardAwareScrollView)$/;
// OtpInput, FileUpload and LanguagePicker name themselves, so they are not listed.
const FIELD_CONTROLS = /^(Input|Textarea|PasswordInput|NumberInput|PhoneInput|TagInput|SelectTrigger|Slider|Switch|Checkbox|RadioGroup|ColorPicker|DatePicker|SegmentedControl)$/;
const FIELD_WRAPPERS = /Field|^(FormItem|FormControl|Label)$/;
const GLASS_MODULES = /^(expo-blur|expo-glass-effect|@react-native-community\/blur|@callstack\/liquid-glass|react-native-blur)(\/|$)/;

const fail = (message) => { throw Object.assign(new Error(message), { isUserError: true }); };
const toPosix = (value) => value.split(path.sep).join("/");

/* ── Names ───────────────────────────────────────────────────────────────── */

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
  // Words in any order: `mutedText` is one swap away from `textMuted`.
  const words = (value) => value.split(/(?=[A-Z])|[-_]/).map((word) => word.toLowerCase());
  const own = words(name), sorted = [...own].sort().join("");
  return [...candidates]
    .map((candidate) => {
      const theirs = words(candidate);
      const shared = own.filter((word) => theirs.includes(word)).length;
      return [Math.min(levenshtein(name.toLowerCase(), candidate.toLowerCase()), levenshtein(sorted, [...theirs].sort().join(""))) - shared * 2, candidate];
    })
    .sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : 1))
    .slice(0, count)
    .map((entry) => entry[1]);
}

/* ── TypeScript, borrowed from the project ───────────────────────────────── */

export function loadTypeScript(cwd = process.cwd()) {
  for (const from of [path.join(path.resolve(cwd), "package.json"), fileURLToPath(import.meta.url)]) {
    try {
      const found = createRequire(from)("typescript");
      if (typeof found.createSourceFile === "function") return found;
    } catch { /* try the next place */ }
  }
  return fail("The check reads code with the TypeScript parser and could not find it. Run `npx expo install --dev typescript`.");
}

/* ── Inventory: what the installed theme actually defines ────────────────── */

/** Reads a literal object without running it. */
/** The value of a literal. `scope` holds the constants declared before it, which a table may name or spread. */
function evaluate(ts, node, scope = {}) {
  if (!node) return undefined;
  if (ts.isAsExpression(node) || ts.isParenthesizedExpression(node) || ts.isSatisfiesExpression(node)) return evaluate(ts, node.expression, scope);
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) return -evaluate(ts, node.operand, scope);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((element) => evaluate(ts, element, scope));
  if (ts.isIdentifier(node)) return scope[node.text];
  if (ts.isPropertyAccessExpression(node)) return evaluate(ts, node.expression, scope)?.[node.name.text];
  if (ts.isObjectLiteralExpression(node)) {
    const result = {};
    for (const property of node.properties) {
      if (ts.isPropertyAssignment(property)) result[property.name.text] = evaluate(ts, property.initializer, scope);
      else if (ts.isSpreadAssignment(property)) Object.assign(result, evaluate(ts, property.expression, scope));
    }
    return result;
  }
  return undefined;
}

/** `theme.<group>` and the generated table its names come from. */
const GROUPS = {
  color: (data) => data.colors?.light, space: (data) => data.space, spacing: (data) => data.spacing, size: (data) => data.pointerSizes,
  radius: (data) => data.radii?.soft, shadow: (data) => data.shadows, elevation: (data) => data.elevation, layer: (data) => data.layers,
  layout: (data) => data.layout, breakpoint: (data) => data.breakpoints, focusRing: (data) => data.focusRing, opacity: (data) => data.opacity,
  stateOpacity: (data) => data.stateOpacity, fontSize: (data) => data.fontSizes, fontWeight: (data) => data.fontWeights,
  leading: (data) => data.leading, tracking: (data) => data.tracking, duration: (data) => data.durations, easing: (data) => data.easings,
};

export function readInventory(ts, directory) {
  const read = (name) => {
    const file = path.join(directory, name);
    return existsSync(file) ? ts.createSourceFile(name, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true) : null;
  };
  const generated = read("generated.ts"), theme = read("createTheme.ts"), surfaces = read("surfaces.ts");
  if (!generated || !theme) return null;
  const data = {};
  for (const source of [generated, theme]) for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) data[declaration.name.text] = evaluate(ts, declaration.initializer, data);
  }
  const members = (source, name) => source?.statements.find((node) => ts.isInterfaceDeclaration(node) && node.name.text === name)?.members.map((member) => member.name.text) ?? [];
  const groups = Object.fromEntries(Object.entries(GROUPS).map(([group, pick]) => [group, Object.keys(pick(data) ?? {})]).filter(([, names]) => names.length));
  const tables = members(surfaces, "SurfaceTable");
  if (tables.length) groups.surface = tables;
  return { data, groups, keys: members(theme, "Theme"), springs: Object.keys(data.springLaws ?? {}) };
}

const TOKEN_FOLDERS = ["lib/native-tokens", "lib/tokens", "native-tokens/src", "native-tokens"];

function findInventory(ts, root, target, given) {
  const candidates = given.length ? given.flatMap((entry) => ["", ...TOKEN_FOLDERS].map((folder) => path.resolve(root, entry, folder))) : [];
  if (!given.length) {
    if (target) candidates.push(...TOKEN_FOLDERS.map((folder) => path.join(target, folder)));
    for (let directory = root; ; directory = path.dirname(directory)) {
      candidates.push(path.join(directory, "node_modules/@virtari-packages/native-tokens/src"), path.join(directory, "packages/native-tokens/src"));
      if (directory === path.dirname(directory)) break;
    }
  }
  for (const candidate of candidates) {
    const inventory = readInventory(ts, candidate);
    if (inventory) return inventory;
  }
  return null;
}

/* ── One file ────────────────────────────────────────────────────────────── */

function checkSource(ts, file, context, emit) {
  const { inventory } = context;
  const source = ts.createSourceFile(file.absolute, file.text, ts.ScriptTarget.Latest, true, /x$/.test(file.extension) || file.extension === ".js" ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const K = ts.SyntaxKind;
  const at = (node) => node.getStart(source);
  const report = (rule, message, node) => emit(rule, message, at(node));

  /* Bindings, found by walking up the scopes. */
  const scopes = new Map();
  const isFunction = (node) => ts.isFunctionLike(node);
  const scopeOf = (node) => {
    let current = node;
    while (current.parent && !ts.isSourceFile(current) && !ts.isBlock(current) && !isFunction(current) && !ts.isForStatement(current) && !ts.isForOfStatement(current) && !ts.isForInStatement(current) && !ts.isCaseBlock(current) && !ts.isCatchClause(current)) current = current.parent;
    return current;
  };
  const declare = (scope, name, binding) => {
    if (!scopes.has(scope)) scopes.set(scope, new Map());
    if (!scopes.get(scope).has(name)) scopes.get(scope).set(name, binding);
  };
  const declarePattern = (scope, name, binding) => {
    if (ts.isIdentifier(name)) { declare(scope, name.text, binding); return; }
    for (const element of name.elements) {
      if (!ts.isBindingElement(element)) continue;
      const key = element.propertyName ?? element.name;
      const step = element.dotDotDotToken ? undefined : ts.isObjectBindingPattern(name) && (ts.isIdentifier(key) || ts.isStringLiteralLike(key) || ts.isNumericLiteral(key)) ? key.text : null;
      declarePattern(scope, element.name, { ...binding, path: step === undefined ? binding.path : [...binding.path, step], element });
    }
  };
  const strings = [];
  const collect = (node) => {
    if (ts.isImportDeclaration(node)) {
      const module = node.moduleSpecifier.text, clause = node.importClause;
      const typeOnly = Boolean(clause?.isTypeOnly);
      if (clause?.name) declare(source, clause.name.text, { kind: "import", module, name: "default", typeOnly });
      const named = clause?.namedBindings;
      if (named && ts.isNamespaceImport(named)) declare(source, named.name.text, { kind: "import", module, name: "*", typeOnly });
      else if (named) for (const element of named.elements) declare(source, element.name.text, { kind: "import", module, name: (element.propertyName ?? element.name).text, typeOnly: typeOnly || element.isTypeOnly });
    } else if (ts.isVariableDeclaration(node)) {
      declarePattern(scopeOf(node), node.name, { kind: "variable", init: node.initializer, type: node.type, path: [], constant: Boolean(node.parent.flags & ts.NodeFlags.Const) });
    } else if (ts.isParameter(node)) {
      declarePattern(node.parent, node.name, { kind: "parameter", parameter: node, type: node.type, path: [] });
    } else if (ts.isFunctionDeclaration(node) && node.name) {
      declare(scopeOf(node.parent), node.name.text, { kind: "function", init: node, path: [] });
    }
    if (ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) || node.kind === K.RegularExpressionLiteral) strings.push([node.getStart(source), node.end]);
    ts.forEachChild(node, collect);
  };
  collect(source);
  const lookup = (identifier) => {
    for (let scope = identifier.parent; scope; scope = scope.parent) {
      const found = scopes.get(scope)?.get(identifier.text);
      if (found) return found;
    }
    return null;
  };

  const strip = (node) => {
    let current = node;
    while (current && (ts.isParenthesizedExpression(current) || ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isNonNullExpression(current))) current = current.expression;
    return current;
  };
  /** The import behind a name: `Text`, `RN.Text`, or null. */
  const imported = (node) => {
    if (!node) return null;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node);
      return binding?.kind === "import" ? { module: binding.module, name: binding.name === "default" || binding.name === "*" ? node.text : binding.name } : null;
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
      const binding = lookup(node.expression);
      if (binding?.kind !== "import") return null;
      return { module: binding.module, name: node.name.text, owner: binding.name === "*" ? "*" : binding.name === "default" ? node.expression.text : binding.name };
    }
    return null;
  };
  const isCallTo = (node, name) => ts.isCallExpression(node) && ((ts.isIdentifier(node.expression) && (node.expression.text === name || imported(node.expression)?.name === name)) || (ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === name));
  const isStyleSheet = (node, method) => ts.isPropertyAccessExpression(node) && node.name.text === method && ts.isIdentifier(node.expression) && (node.expression.text === "StyleSheet" || imported(node.expression)?.name === "StyleSheet");

  /** The path from the theme to this expression: `theme.color.text` is ["color", "text"]. Null when it is not the theme. */
  const themePath = (input, depth = 0) => {
    const node = strip(input);
    if (!node || depth > 12) return null;
    if (ts.isIdentifier(node)) return bindingPath(lookup(node), depth);
    if (ts.isCallExpression(node)) {
      if (isCallTo(node, "useTheme") || isCallTo(node, "createTheme")) return [];
      if (isCallTo(node, "useMemo") && node.arguments[0]) { const [only] = returned(node.arguments[0]); return only ? themePath(only, depth + 1) : null; }
      return null;
    }
    if (ts.isPropertyAccessExpression(node)) {
      if (node.name.text === "theme" && ts.isCallExpression(node.expression) && isCallTo(node.expression, "useEnvironment")) return [];
      const base = themePath(node.expression, depth + 1);
      return base && [...base, node.name.text];
    }
    if (ts.isElementAccessExpression(node)) {
      const base = themePath(node.expression, depth + 1);
      const key = strip(node.argumentExpression);
      return base && [...base, ts.isStringLiteralLike(key) || ts.isNumericLiteral(key) ? key.text : null];
    }
    return null;
  };
  const bindingPath = (binding, depth = 0) => {
    if (!binding || binding.kind === "import" || binding.kind === "function") return null;
    let base = null;
    if (binding.type && /^Theme$/.test(binding.type.getText(source))) base = [];
    // `({ theme }: { theme: Theme })`, or the same through an interface of this file.
    else if (binding.type && binding.path.length && isThemeType(memberType(binding.type, binding.path[0]))) return binding.path.slice(1);
    else if (binding.kind === "variable" && binding.init) base = themePath(binding.init, depth + 1);
    else if (binding.kind === "parameter") {
      const owner = binding.parameter.parent;
      if (owner.parameters[0] === binding.parameter && ts.isCallExpression(owner.parent) && isCallTo(owner.parent, "createStyles")) base = [];
    }
    return base && [...base, ...binding.path];
  };

  const isThemeType = (type) => Boolean(type && type.getText(source) === "Theme");
  const memberType = (type, name) => {
    const shape = ts.isTypeReferenceNode(type) ? source.statements.find((node) => (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name.text === type.getText(source)) : type;
    const members = shape && (shape.members ?? (shape.type && ts.isTypeLiteralNode(shape.type) ? shape.type.members : null));
    return members?.find((member) => ts.isPropertySignature(member) && member.name.getText(source) === name)?.type ?? null;
  };

  /** Expressions a function returns. */
  function returned(node) {
    const fn = strip(node);
    if (!fn || !isFunction(fn) || !fn.body) return [];
    if (!ts.isBlock(fn.body)) return [fn.body];
    const out = [];
    const visit = (child) => {
      if (isFunction(child)) return;
      if (ts.isReturnStatement(child)) { if (child.expression) out.push(child.expression); return; }
      ts.forEachChild(child, visit);
    };
    visit(fn.body);
    return out;
  }
  const followed = (binding) => {
    if (!binding || (binding.kind !== "variable" && binding.kind !== "function") || !binding.init) return null;
    let node = binding.init;
    for (const step of binding.path) {
      const object = objectOf(node);
      node = step === null ? null : object && propertyOf(object, step);
      if (!node) return null;
    }
    return node;
  };
  const propertyOf = (object, name) => {
    for (const property of object.properties) {
      if (ts.isPropertyAssignment(property) && property.name.text === name) return property.initializer;
      if (ts.isShorthandPropertyAssignment(property) && property.name.text === name) return property.name;
    }
    return null;
  };
  /** The object literal behind a style table or a lookup constant. */
  function objectOf(input, depth = 0) {
    const node = strip(input);
    if (!node || depth > 8) return null;
    if (ts.isObjectLiteralExpression(node)) return node;
    if (ts.isIdentifier(node)) { const init = followed(lookup(node)); return init ? objectOf(init, depth + 1) : null; }
    if (ts.isCallExpression(node)) {
      if (isStyleSheet(node.expression, "create")) return objectOf(node.arguments[0], depth + 1);
      if (isCallTo(node, "createStyles")) { const [only] = returned(node.arguments[0]); return only ? objectOf(only, depth + 1) : null; }
      if (isCallTo(node, "useMemo")) { const [only] = returned(node.arguments[0]); return only ? objectOf(only, depth + 1) : null; }
      if (ts.isIdentifier(node.expression)) {
        const init = followed(lookup(node.expression));
        if (init && ts.isCallExpression(strip(init))) return objectOf(init, depth + 1);
        if (init) { const [only] = returned(init); return only ? objectOf(only, depth + 1) : null; }
      }
    }
    if (ts.isPropertyAccessExpression(node)) {
      const base = objectOf(node.expression, depth + 1);
      const value = base && propertyOf(base, node.name.text);
      return value ? objectOf(value, depth + 1) : null;
    }
    return null;
  }

  /** Every style object an expression can produce. */
  const styleObjects = (input, animated = false, depth = 0, out = []) => {
    const node = strip(input);
    if (!node || depth > 10) return out;
    const more = (child, moving = animated) => styleObjects(child, moving, depth + 1, out);
    if (ts.isObjectLiteralExpression(node)) {
      out.push({ object: node, animated });
      for (const property of node.properties) if (ts.isSpreadAssignment(property)) more(property.expression);
    } else if (ts.isArrayLiteralExpression(node)) node.elements.forEach((element) => more(ts.isSpreadElement(element) ? element.expression : element));
    else if (ts.isConditionalExpression(node)) { more(node.whenTrue); more(node.whenFalse); }
    else if (ts.isBinaryExpression(node)) { more(node.left); more(node.right); }
    else if (isFunction(node)) returned(node).forEach((value) => more(value));
    else if (ts.isIdentifier(node)) { const init = followed(lookup(node)); if (init && !isFunction(init)) more(init); }
    else if (ts.isCallExpression(node)) {
      if (isCallTo(node, "useAnimatedStyle")) returned(node.arguments[0]).forEach((value) => more(value, true));
      else if (isCallTo(node, "useMemo")) returned(node.arguments[0]).forEach((value) => more(value));
      else if (isStyleSheet(node.expression, "flatten") || isStyleSheet(node.expression, "compose")) node.arguments.forEach((argument) => more(argument));
      else if (ts.isIdentifier(node.expression)) { const init = followed(lookup(node.expression)); if (init && isFunction(strip(init))) returned(init).forEach((value) => more(value)); }
    } else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      if (themePath(node)) return out;
      const table = objectOf(node.expression);
      if (!table) return out;
      const key = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isStringLiteralLike(strip(node.argumentExpression)) ? strip(node.argumentExpression).text : null;
      if (key !== null) { const value = propertyOf(table, key); if (value) more(value); }
      else for (const property of table.properties) if (ts.isPropertyAssignment(property)) more(property.initializer);
    }
    return out;
  };

  /** Literal values an expression can take, with constants of this file followed. */
  const literals = (input, depth = 0, inSum = false, via = null, out = []) => {
    const node = strip(input);
    if (!node || depth > 8) return out;
    const push = (value, extra) => out.push({ value, node: via ?? node, inSum, ...extra });
    const more = (child, sum = inSum) => literals(child, depth + 1, sum, via, out);
    if (ts.isNumericLiteral(node)) push(Number(node.text));
    else if (ts.isStringLiteralLike(node)) push(node.text);
    else if (ts.isTemplateExpression(node)) push(node.head.text + node.templateSpans.map((span) => ` ${span.literal.text}`).join(""), { template: true });
    else if (ts.isPrefixUnaryExpression(node) && node.operator === K.MinusToken) {
      const before = out.length;
      more(node.operand);
      for (let index = before; index < out.length; index += 1) if (typeof out[index].value === "number") out[index].value *= -1;
    } else if (ts.isConditionalExpression(node)) { more(node.whenTrue); more(node.whenFalse); }
    else if (ts.isBinaryExpression(node)) {
      const kind = node.operatorToken.kind;
      if (kind === K.BarBarToken || kind === K.QuestionQuestionToken) { more(node.left); more(node.right); }
      else if (kind === K.AmpersandAmpersandToken) more(node.right);
      else if (kind === K.PlusToken || kind === K.MinusToken) { more(node.left, true); more(node.right, true); }
      else if (kind === K.AsteriskToken || kind === K.SlashToken) {
        const sides = [node.left, node.right];
        const [plain, other] = usesTheme(sides[0]) ? [sides[1], sides[0]] : [sides[0], sides[1]];
        if (usesTheme(other)) for (const entry of literals(plain, depth + 1)) if (typeof entry.value === "number" && ![-1, 1, 2, 0.5].includes(entry.value)) push(entry.value, { factor: true });
      }
    } else if (ts.isCallExpression(node)) {
      if (ts.isPropertyAccessExpression(node.expression) && ts.isIdentifier(node.expression.expression)) {
        const [owner, method] = [node.expression.expression.text, node.expression.name.text];
        if (owner === "Math" && /^(max|min|round|floor|ceil)$/.test(method)) node.arguments.forEach((argument) => more(argument));
        else if (owner === "Platform" && method === "select") { const table = objectOf(node.arguments[0]); table?.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) more(property.initializer); }); }
      }
    } else if (ts.isIdentifier(node)) {
      const binding = lookup(node);
      const init = binding?.constant ? followed(binding) : null;
      if (init && !themePath(node) && !isFunction(strip(init))) literals(init, depth + 1, inSum, via ?? node, out);
    } else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      if (themePath(node)) return out;
      const table = objectOf(node.expression);
      const key = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isStringLiteralLike(strip(node.argumentExpression)) ? strip(node.argumentExpression).text : null;
      if (table && key !== null) { const value = propertyOf(table, key); if (value) literals(value, depth + 1, inSum, via ?? node, out); }
      else if (table) table.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) literals(property.initializer, depth + 1, inSum, via ?? node, out); });
    }
    return out;
  };
  const usesTheme = (node) => {
    let found = false;
    const visit = (child) => {
      if (found) return;
      if (ts.isExpression(child) && themePath(child)) { found = true; return; }
      ts.forEachChild(child, visit);
    };
    visit(node);
    return found;
  };
  const numbers = (node) => literals(node).filter((entry) => typeof entry.value === "number" && entry.value !== 0);
  const isNegative = (input) => {
    const node = strip(input);
    if (!node) return false;
    if (ts.isPrefixUnaryExpression(node) && node.operator === K.MinusToken) return !(ts.isNumericLiteral(node.operand) && Number(node.operand.text) === 0);
    if (ts.isConditionalExpression(node)) return isNegative(node.whenTrue) || isNegative(node.whenFalse);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === K.AsteriskToken) return isNegative(node.left) !== isNegative(node.right);
    return numbers(node).some((entry) => entry.value < 0 && !entry.inSum);
  };

  /* Values. */
  const colorOf = (value, namedToo = true) => {
    if (typeof value !== "string") return null;
    const text = value.trim();
    if (HEX_COLOR.test(text)) return text;
    if (COLOR_FUNCTION.test(text)) return `${COLOR_FUNCTION.exec(text)[1]}()`;
    if (/gradient\(/i.test(text)) return "a gradient";
    return namedToo && NAMED_COLORS.has(text.toLowerCase()) ? text : null;
  };
  const reportedColors = new Set();
  const checkColor = (label, expression, rule = "VDN001") => {
    let hit = false;
    for (const entry of literals(expression)) {
      const color = colorOf(entry.value);
      if (!color) continue;
      hit = true;
      report(rule, `${label} uses the raw color ${color}.`, entry.node);
    }
    if (hit) markColors(expression);
    return hit;
  };
  const markColors = (node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) reportedColors.add(node);
    else if (ts.isIdentifier(node)) { const init = lookup(node)?.init; if (init && !reportedColors.has(node)) { reportedColors.add(node); markColors(init); } }
    ts.forEachChild(node, markColors);
  };
  const closest = (value, table, print) => {
    if (!table) return "";
    const pixels = Math.abs(value);
    const entries = Object.entries(table).filter(([, size]) => typeof size === "number");
    const exact = entries.find(([, size]) => size === pixels);
    if (exact) return ` ${pixels} is ${print(exact[0])}.`;
    const near = entries.sort((a, b) => Math.abs(a[1] - pixels) - Math.abs(b[1] - pixels)).slice(0, 2);
    return near.length ? ` ${pixels} is not on the scale; the nearest steps are ${near.map(([name, size]) => `${print(name)} = ${size}`).join(" and ")}.` : "";
  };
  const spaceHint = (value) => closest(value, inventory?.data.space, (name) => `theme.space[${name === "px" ? '"px"' : name}]`);
  const sizeHint = (value) => { const exact = Object.entries(inventory?.data.touchSizes ?? {}).find(([, size]) => size === value); return exact ? ` ${value} is theme.size${/^\d/.test(exact[0]) ? `["${exact[0]}"]` : `.${exact[0]}`} on touch.` : ""; };
  const typeHint = (value) => closest(value, inventory?.data.fontSizes, (name) => `theme.fontSize${/^\d/.test(name) ? `["${name}"]` : `.${name}`}`);
  const isLength = (value) => typeof value === "string" && /^-?[\d.]+(px|rem|em|pt)$/i.test(value.trim()) && Number.parseFloat(value) !== 0;

  const scanned = new Set();
  const scanStyle = ({ object, animated }) => {
    if (scanned.has(object)) return;
    scanned.add(object);
    for (const property of object.properties) {
      const named = ts.isPropertyAssignment(property) || ts.isShorthandPropertyAssignment(property);
      if (!named || !(ts.isIdentifier(property.name) || ts.isStringLiteralLike(property.name))) continue;
      const name = property.name.text;
      const value = ts.isPropertyAssignment(property) ? property.initializer : property.name;
      checkProperty(name, value, property, animated);
    }
  };
  const raw = (rule, name, value, hint = () => "", allowed = () => false) => {
    const seen = new Set();
    for (const entry of literals(value)) {
      const number = typeof entry.value === "number" ? entry.value : isLength(entry.value) ? Number.parseFloat(entry.value) : 0;
      if (!number || seen.has(entry.node)) continue;
      if (entry.factor) { seen.add(entry.node); report(rule, `${name} scales a token by ${entry.value}, which is a raw value in disguise.`, entry.node); continue; }
      if (allowed(number) || (entry.inSum && Math.abs(number) <= 2)) continue;
      seen.add(entry.node);
      report(rule, `${name} uses the raw value ${entry.value}.${hint(number)}`, entry.node);
    }
  };
  const checkProperty = (name, value, property, animated) => {
    if (PHYSICAL_PROPERTY.test(name)) report("VDN020", `${name} is a physical left/right property.`, property);
    if (name === "textAlign") for (const entry of literals(value)) if (/^(left|right)$/.test(entry.value)) report("VDN020", `textAlign: ${entry.value} is a physical direction.`, entry.node);
    if (COLOR_PROPERTY.test(name)) checkColor(name, value);
    else if (SPACING_PROPERTY.test(name)) {
      raw("VDN002", name, value, spaceHint);
      if ((/^margin/.test(name) || INSET_PROPERTY.test(name)) && isNegative(value)) report("VDN022", `${name} is negative, which pulls this box over its neighbour.`, property);
    } else if (STROKE_PROPERTY.test(name)) raw("VDN002", name, value, () => " Only strokes of 1 and 2 may be literal.", (number) => number === 1 || number === 2);
    else if (SIZE_PROPERTY.test(name)) raw("VDN003", name, value, sizeHint);
    else if (RADIUS_PROPERTY.test(name)) raw("VDN004", name, value);
    else if (SHADOW_PROPERTY.test(name)) {
      const table = strip(value);
      const written = literals(value).some((entry) => (typeof entry.value === "number" && entry.value !== 0) || (typeof entry.value === "string" && (/[1-9]/.test(entry.value) || colorOf(entry.value))));
      const byHand = ts.isObjectLiteralExpression(table) || ts.isArrayLiteralExpression(table);
      if (written || byHand) { report("VDN005", `${name} is written by hand.`, property); markColors(value); }
    } else if (TYPE_PROPERTY.test(name)) {
      for (const entry of literals(value)) {
        if (entry.value === 0 || entry.value === "" || (entry.inSum && Math.abs(entry.value) <= 2)) continue;
        report("VDN006", entry.factor ? `${name} scales a token by ${entry.value}, which is a raw value in disguise.` : `${name} uses the raw value ${entry.value}.${name === "fontSize" && typeof entry.value === "number" ? typeHint(entry.value) : ""}`, entry.node);
      }
    } else if (name === "zIndex") {
      for (const entry of literals(value)) if (typeof entry.value === "number" && ![0, 1, -1].includes(entry.value)) report("VDN007", `zIndex: ${entry.value} is a raw layer number.`, entry.node);
    } else if (MOTION_PROPERTY.test(name)) {
      for (const entry of literals(value)) if (entry.value !== 0 && entry.value !== "0s") report("VDN008", `${name} is written by hand.`, entry.node);
    } else if (name === "position") {
      for (const entry of literals(value)) if (/^(absolute|fixed)$/.test(entry.value)) report("VDN021", `position: ${entry.value} takes this box out of the layout flow.`, property);
    } else if (/^(backdropFilter|WebkitBackdropFilter)$/.test(name)) report("VDN026", `${name} draws its own blur.`, property);
    else if (name === "transform" && !animated) {
      const list = strip(value);
      const moves = ts.isArrayLiteralExpression(list)
        ? list.elements.some((element) => { const object = strip(element); return ts.isObjectLiteralExpression(object) && object.properties.some((step) => ts.isPropertyAssignment(step) && /^(translate[XY]?|matrix)$/.test(step.name.text) && literals(step.initializer).some((entry) => entry.value !== 0)); })
        : literals(value).some((entry) => /translate|matrix/.test(String(entry.value)));
      if (moves) report("VDN022", "transform moves the box out of its layout slot.", property);
    }
  };

  /* Elements. */
  const elementName = (tag) => (ts.isIdentifier(tag) ? tag.text : ts.isPropertyAccessExpression(tag) ? tag.name.text : tag.getText(source));
  const originalName = (tag) => imported(tag)?.name ?? elementName(tag);
  const isRN = (tag) => imported(tag)?.module === "react-native";
  const isVirtari = (tag) => { const from = imported(tag); return Boolean(from && (/^@virtari-packages\/native-/.test(from.module) || /(^|\/)virtari\//.test(from.module))); };
  const attributes = (opening) => {
    const map = new Map();
    let spread = false;
    for (const attribute of opening.attributes.properties) {
      if (ts.isJsxSpreadAttribute(attribute)) spread = true;
      else {
        const init = attribute.initializer;
        map.set(attribute.name.getText(source), { node: attribute, value: init && ts.isJsxExpression(init) ? init.expression ?? null : init ?? true });
      }
    }
    return { map, spread };
  };
  const present = (map, names) => names.some((name) => {
    const entry = map.get(name);
    if (!entry) return false;
    return entry.value === true || entry.value === null ? false : !(ts.isStringLiteralLike(entry.value) && entry.value.text.trim() === "");
  });
  const isTrue = (entry) => Boolean(entry) && (entry.value === true || entry.value?.kind === K.TrueKeyword);
  const childrenOf = (opening) => (ts.isJsxOpeningElement(opening) ? opening.parent.children : []);
  const NAME_PROPS = ["accessibilityLabel", "aria-label", "accessibilityLabelledBy", "aria-labelledby", "label"];
  const TEXT_ELEMENT = /^(Text|Heading|BaseText|Label|CardTitle|CardDescription)$/;

  /** True when a child can only be an icon: `<Icon …/>` or `<IconPlus />`. */
  const onlyIcons = (children) => {
    let icons = 0;
    for (const child of children) {
      if (ts.isJsxText(child)) { if (child.text.trim()) return false; continue; }
      if (ts.isJsxExpression(child)) { if (!child.expression) continue; if (!ts.isJsxElement(strip(child.expression)) && !ts.isJsxSelfClosingElement(strip(child.expression))) return false; if (!onlyIcons([strip(child.expression)])) return false; icons += 1; continue; }
      const opening = ts.isJsxElement(child) ? child.openingElement : ts.isJsxSelfClosingElement(child) ? child : null;
      if (!opening || !/^Icon([A-Z]|$)/.test(originalName(opening.tagName))) return false;
      icons += 1;
    }
    return icons > 0 || children.length === 0 || children.every((child) => ts.isJsxText(child));
  };
  const isUpright = (opening) => { const value = attributes(opening).map.get("orientation")?.value; return Boolean(value && value !== true && ts.isStringLiteralLike(value) && value.text === "vertical"); };
  const openingOf = (node) => (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : null);
  const meaningful = (children) => children.filter((child) => !(ts.isJsxText(child) ? !child.text.trim() : ts.isJsxExpression(child) && !child.expression));
  /** A wrapper says nothing itself, so what stands first in it stands where it stands. */
  const PLAIN_WRAPPER = /^(Tabs|TabsPanels|Stack|Col|Card|CardContent|Container|Section|View)$/;
  const firstSelector = (child) => {
    const opening = child && openingOf(child);
    if (!opening) return null;
    const name = originalName(opening.tagName);
    if (/^(SegmentedControl|TabsList)$/.test(name)) return isUpright(opening) ? null : opening;
    if (!PLAIN_WRAPPER.test(name) || (name === "Tabs" && isUpright(opening))) return null;
    return firstSelector(meaningful(childrenOf(opening))[0]);
  };
  /** A second row of tabs directly under this one: next to it in a column, or first in the panel of its tabs. */
  const selectorUnder = (opening, panel) => {
    const element = ts.isJsxSelfClosingElement(opening) ? opening : opening.parent;
    for (let parent = element.parent; parent && !isFunction(parent); parent = parent.parent) {
      if (ts.isJsxElement(parent) && originalName(parent.openingElement.tagName) === "Tabs") { if (isUpright(parent.openingElement)) return null; break; }
    }
    if (isUpright(opening)) return null;
    if (panel) return firstSelector(meaningful(childrenOf(opening))[0]);
    const parent = element.parent;
    if (!parent || !(ts.isJsxElement(parent) || ts.isJsxFragment(parent))) return null;
    if (ts.isJsxElement(parent) && /^(Cluster|Row)$/.test(originalName(parent.openingElement.tagName))) return null;
    const siblings = meaningful(parent.children);
    return firstSelector(siblings[siblings.indexOf(element) + 1]);
  };
  const insideField = (node) => {
    for (let parent = node.parent; parent && !isFunction(parent); parent = parent.parent) {
      if (ts.isJsxElement(parent) && parent.openingElement !== node) {
        const wrapper = parent.openingElement;
        // An app's own wrapper counts when it is given a label to show.
        if (FIELD_WRAPPERS.test(originalName(wrapper.tagName)) || (!isRN(wrapper.tagName) && present(attributes(wrapper).map, ["label"]))) return true;
      }
      if (ts.isJsxAttribute(parent)) return false;
    }
    return false;
  };
  /** The control that sizes the icon at `opening`: the nearest one that holds it as a child or in a prop. */
  const iconControl = (opening) => {
    for (let node = opening.parent, prop = false; node; node = node.parent) {
      if (ts.isJsxAttribute(node)) prop = true;
      const owner = openingOf(node);
      if (!owner || owner === opening) continue;
      const name = originalName(owner.tagName);
      if (ICON_CONTROLS.test(name) && (prop || !ICON_CONTROLS_PROPS_ONLY.test(name))) return name;
      if (isVirtari(owner.tagName) || prop) return null;
    }
    return null;
  };
  const holdsText = (opening) => {
    if (TEXT_ELEMENT.test(originalName(opening.tagName))) return true;
    let found = false;
    const visit = (node) => {
      if (found) return;
      if (ts.isJsxText(node)) { if (node.text.trim()) found = true; return; }
      const inner = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : null;
      if (inner) {
        const name = originalName(inner.tagName);
        if (SCROLLERS.test(name)) return;
        if (TEXT_ELEMENT.test(name)) { found = true; return; }
        if (ts.isJsxElement(node)) node.children.forEach(visit);
        return;
      }
      ts.forEachChild(node, visit);
    };
    childrenOf(opening).forEach(visit);
    return found;
  };

  const checkElement = (opening) => {
    const tag = opening.tagName;
    const name = originalName(tag);
    const { map, spread } = attributes(opening);
    const from = imported(tag);
    const animatedRaw = from?.owner === "Animated" && rawElement(name);
    if ((from && (from.module === "react-native" || from.module === "react-native-gesture-handler") && rawElement(name)) || animatedRaw) report("VDN030", `Raw <${tag.getText(source)}> from ${from.module}; use ${rawElement(name)}.`, opening);
    else if (isRN(tag) || name === "Text" || name === "Heading" || name === "Surface") {
      const role = map.get("accessibilityRole") ?? map.get("role");
      const press = map.get("onPress") ?? map.get("onTouchEnd") ?? map.get("onTouchStart") ?? map.get("onStartShouldSetResponder");
      if (press && !role && !/^(ScrollView|Image)$/.test(name)) report("VDN030", `Press handler on <${name}>; use Button (variant="link" inside text) so it has a role, feedback and a 44 point target.`, press.node);
      if (isRN(tag) && role && role.value !== true && role.value && ts.isStringLiteralLike(role.value) && /^(button|link|checkbox|switch|tab|menuitem|radio|slider|adjustable|combobox)$/.test(role.value.text)) report("VDN030", `role ${role.value.text} on a <${name}>; use the Virtari component, which already has the role, states and target size.`, role.node);
    }

    const colorData = /^Color(Picker|Fill)$/.test(name); // Its colors are content, not styling.
    for (const [prop, { node, value }] of map) {
      if (value === true || value === null) continue;
      if (colorData) markColors(value);
      if (STYLE_PROP.test(prop) && !(ts.isStringLiteralLike(strip(value)))) styleObjects(value).forEach(scanStyle);
      else if (COLOR_PROP.test(prop)) checkColor(prop, value);
      else if (/^(gap|padding|paddingInline|paddingBlock|rowGap|columnGap|gutter)$/.test(prop) && !isRN(tag)) raw("VDN002", prop, value, spaceHint);
      else if (prop === "radius" && !/^(RadialGradient|Circle)$/.test(name)) raw("VDN004", prop, value);
      else if (prop === "size" && /^Icon/.test(name) && iconControl(opening)) report("VDN037", `<${name}> in <${iconControl(opening)}> has a size of its own.`, node);
      else if (prop === "size" && (isVirtari(tag) || /^Icon/.test(name))) raw("VDN003", prop, value);
      else if (prop === "allowFontScaling" && value.kind === K.FalseKeyword) report("VDN033", "allowFontScaling={false} ignores the person's text size.", node);
      else if (prop === "maxFontSizeMultiplier") { for (const entry of literals(value)) if (typeof entry.value === "number" && entry.value > 0 && entry.value < 2) report("VDN033", `maxFontSizeMultiplier={${entry.value}} caps text below twice its size.`, node); }
      else if (prop === "colors" && /^(VirtariProvider|ThemeScope)$/.test(name)) checkBrand(value);
    }

    const surfaceStyle = map.get("surfaceStyle");
    if (surfaceStyle && name === "ThemeScope" && opening.parent && ts.isJsxElement(opening.parent)) {
      const elements = opening.parent.children.filter((child) => ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child));
      const only = elements.length === 1 ? originalName((ts.isJsxElement(elements[0]) ? elements[0].openingElement : elements[0]).tagName) : null;
      if (only && /^(Card\w*|\w*Input|\w*Field|Textarea|Select\w*|Button\w*|Badge|Chip|Alert|Table\w*|DataTable|Checkbox\w*|Switch|Toggle|Surface)$/.test(only)) report("VDN025", `surfaceStyle is set for a single <${only}>; a mode belongs to the app or a large region.`, surfaceStyle.node);
    }

    if (!SCROLLERS.test(name) && !/^(Image|ImageBackground|Svg|Skeleton)$/.test(name) && map.has("style") && map.get("style").value && map.get("style").value !== true) {
      for (const { object, animated } of styleObjects(map.get("style").value)) {
        if (animated) continue;
        const height = object.properties.find((property) => ts.isPropertyAssignment(property) && property.name.text === "height");
        if (!height) continue;
        const value = strip(height.initializer);
        const fixed = (themePath(value)?.length ?? 0) > 1 || literals(value).some((entry) => (typeof entry.value === "number" && entry.value !== 0) || isLength(entry.value));
        if (fixed && holdsText(opening)) report("VDN034", `<${elementName(tag)}> holds text and has a fixed height.`, height);
      }
    }

    if (/^(SegmentedControl|TabsList|TabsContent)$/.test(name) && !isRN(tag)) {
      const second = selectorUnder(opening, name === "TabsContent");
      if (second) report("VDN027", `<${second.tagName.getText()}> stands directly under ${name === "TabsContent" ? "the tabs of its panel" : `another <${name}>`}.`, second);
    }

    if (!spread && !(isRN(tag) && rawElement(name))) {
      const named = present(map, NAME_PROPS);
      // `<Command.Input>` is a part that its parent names.
      const part = ts.isPropertyAccessExpression(tag);
      if (FIELD_CONTROLS.test(name) && !part && !named && !insideField(opening)) {
        const worded = /^(Checkbox|Switch|RadioGroup)$/.test(name) && childrenOf(opening).some((child) => (ts.isJsxText(child) ? child.text.trim() : name !== "RadioGroup"));
        if (!worded) report("VDN032", `<${name}> has no accessible name (no Field around it and no accessibilityLabel).`, opening);
      }
      if (/^(Button|Toggle|Pressable|IconButton|ToggleGroupItem|BreadcrumbLink)$/.test(name) && !named && !isTrue(map.get("asChild"))) {
        const children = childrenOf(opening);
        const flagged = isTrue(map.get("iconOnly"));
        const passed = map.has("children");
        if (!passed && (flagged || onlyIcons(children))) {
          const empty = !children.some((child) => !ts.isJsxText(child) || child.text.trim()) && !map.has("leftSection") && !map.has("rightSection");
          report("VDN032", `${empty ? "Empty" : "Icon-only"} <${name}> has no accessibilityLabel.`, opening);
        }
      }
    }

    if ((isRN(tag) && /^(View|ScrollView|KeyboardAvoidingView|ImageBackground)$/.test(name)) || /^(SafeAreaView|Surface)$/.test(name) || (from?.owner === "Animated" && /^(View|ScrollView)$/.test(name))) {
      for (const child of childrenOf(opening)) {
        if (ts.isJsxText(child) && child.text.trim()) report("VDN036", `The words "${child.text.trim().slice(0, 40)}" sit directly in <${elementName(tag)}>.`, { getStart: () => child.pos + child.text.search(/\S/) });
        else if (ts.isJsxExpression(child) && child.expression && (ts.isStringLiteralLike(child.expression) ? child.expression.text.trim() : ts.isTemplateExpression(child.expression))) report("VDN036", `A string sits directly in <${elementName(tag)}>.`, child);
      }
    }
  };

  /** Role overrides are the supported way to rebrand, so raw colors are right here and only the names are checked. */
  const checkBrand = (value) => {
    const object = objectOf(value);
    if (!object) return;
    for (const property of object.properties) {
      if (!ts.isPropertyAssignment(property)) continue;
      const role = property.name.text;
      // One map for every scheme, or one map per scheme.
      if (inventory?.data.colors?.[role]) { checkBrand(property.initializer); continue; }
      markColors(property.initializer);
      if (inventory?.groups.color && !inventory.groups.color.includes(role)) report("VDN010", `colors.${role} is not a color role.${hint(role, "color", "")}`, property);
    }
  };
  const isBrandObject = (node) => {
    const object = node.parent && ts.isPropertyAssignment(node.parent) && ts.isObjectLiteralExpression(node.parent.parent) ? node.parent.parent : null;
    return Boolean(object && inventory?.groups.color && object.properties.every((property) => ts.isPropertyAssignment(property) && inventory.groups.color.includes(property.name.text)));
  };

  /* Theme names. */
  const spell = (group, name, prefix = "theme.") => `${prefix}${prefix ? `${group}` : ""}${/^[A-Za-z_]\w*$/.test(name) ? `${prefix ? "." : ""}${name}` : /^\d+(\.\d+)?$/.test(name) ? `[${name}]` : `["${name}"]`}`;
  const hint = (name, group, prefix) => {
    const names = inventory.groups[group];
    if (!names) return "";
    const picks = /^\d/.test(name) && names.every((entry) => /^[\d.]+$|^px$/.test(entry)) ? names.filter((entry) => entry !== "px").sort((a, b) => Math.abs(a - name) - Math.abs(b - name)).slice(0, 3) : nearest(name, names);
    return ` Closest real names: ${picks.map((entry) => spell(group, entry, prefix)).join(", ")}.`;
  };
  const checkPath = (steps, node) => {
    if (!inventory || !steps?.length) return;
    const [group, name] = steps;
    if (steps.length === 1) {
      if (group === "palette") report("VDN015", "theme.palette holds raw ramp steps.", node);
      else if (group !== null && inventory.keys.length && !inventory.keys.includes(group)) {
        const owner = Object.entries(inventory.groups).find(([, names]) => names.includes(group));
        report("VDN010", `theme.${group} does not exist.${owner ? ` Did you mean ${spell(owner[0], group)}?` : ` Closest real names: ${nearest(group, inventory.keys).map((entry) => `theme.${entry}`).join(", ")}.`}`, node);
      }
    } else if (steps.length === 2 && name !== null && inventory.groups[group]) {
      if (!inventory.groups[group].includes(name)) {
        if (group === "color" && /^[a-zA-Z]+\d{1,4}$/.test(name)) report("VDN015", `theme.color.${name} is a numbered ramp step, and not one that exists.`, node);
        else report("VDN010", `${spell(group, name)} is not a Virtari token.${hint(name, group)}`, node);
      } else if (group === "color" && /\d$/.test(name) && !/^chart\d$/.test(name)) report("VDN015", `theme.color.${name} is a raw ramp step.`, node);
    }
  };
  const checkTypeCall = (node) => {
    const [size, weight, leading] = node.arguments;
    for (const entry of size ? literals(size) : []) {
      if (typeof entry.value === "number") report("VDN006", `theme.type() is given the raw size ${entry.value}.${typeHint(entry.value)}`, entry.node);
      else if (inventory?.groups.fontSize && !inventory.groups.fontSize.includes(entry.value)) report("VDN010", `"${entry.value}" is not a text size.${hint(entry.value, "fontSize")}`, entry.node);
    }
    for (const entry of weight ? literals(weight) : []) if (inventory?.groups.fontWeight && !inventory.groups.fontWeight.includes(String(entry.value))) report("VDN010", `"${entry.value}" is not a font weight.${hint(String(entry.value), "fontWeight")}`, entry.node);
    for (const entry of leading ? literals(leading) : []) {
      if (typeof entry.value === "number") report("VDN006", `theme.type() is given the raw line height ${entry.value}.`, entry.node);
      else if (inventory?.groups.leading && !inventory.groups.leading.includes(entry.value)) report("VDN010", `"${entry.value}" is not a line height.${hint(entry.value, "leading")}`, entry.node);
    }
  };

  /* Motion. */
  const rootIdentifier = (node) => {
    let current = node;
    while (ts.isPropertyAccessExpression(current) || ts.isCallExpression(current)) current = current.expression;
    return ts.isIdentifier(current) ? current : null;
  };
  const checkCall = (node) => {
    const callee = node.expression;
    const from = imported(callee);
    const reanimated = from?.module === "react-native-reanimated";
    if (reanimated && /^with(Timing|Spring|Decay)$/.test(from.name)) {
      const config = node.arguments[1];
      if (!config) { if (from.name !== "withDecay") report("VDN008", `${from.name}() without a config uses the library's own motion.`, node); }
      else {
        const object = objectOf(config);
        const written = object?.properties.filter((property) => ts.isPropertyAssignment(property) && /^(duration|easing|stiffness|damping|mass|dampingRatio|velocity|clamp|deceleration)$/.test(property.name.text) && (literals(property.initializer).some((entry) => typeof entry.value === "number" && entry.value !== 0) || /\bEasing\b/.test(property.initializer.getText(source))));
        if (written?.length) report("VDN008", `${from.name}() is given its own ${written.map((property) => property.name.text).join(", ")}.`, node);
      }
    } else if (reanimated && from.name === "withDelay") { if (numbers(node.arguments[0]).length) report("VDN008", `withDelay() uses the raw delay ${numbers(node.arguments[0])[0].value}.`, node); }
    else if (reanimated && from.name === "withRepeat") { if (literals(node.arguments[1]).some((entry) => entry.value === -1)) report("VDN008", "withRepeat(…, -1) never stops.", node); }
    else if (/^(fadeTo|springTo)$/.test(from?.name ?? "") && isVirtariModule(from.module)) {
      if (from.name === "fadeTo") for (const entry of node.arguments[1] ? literals(node.arguments[1]) : []) {
        if (typeof entry.value === "number" && entry.value !== 0) report("VDN008", `fadeTo() uses the raw duration ${entry.value}.${closest(entry.value, inventory?.data.durations, (name) => `"${name}"`)}`, entry.node);
        else if (typeof entry.value === "string" && inventory?.groups.duration && !inventory.groups.duration.includes(entry.value)) report("VDN010", `"${entry.value}" is not a duration.${hint(entry.value, "duration")}`, entry.node);
      }
      else for (const entry of node.arguments[1] ? literals(node.arguments[1]) : []) if (typeof entry.value === "string" && inventory?.springs.length && !inventory.springs.includes(entry.value)) report("VDN010", `"${entry.value}" is not a spring. The springs are ${inventory.springs.join(", ")}.`, entry.node);
    } else if (ts.isPropertyAccessExpression(callee)) {
      const method = callee.name.text;
      const root = rootIdentifier(callee);
      const origin = root && imported(root);
      if (origin?.module === "react-native" && origin.name === "Animated" && /^(timing|spring|decay|loop)$/.test(method)) report("VDN008", `Animated.${method}() from react-native; Virtari motion runs on Reanimated through springTo and fadeTo.`, node);
      else if (origin?.module === "react-native" && origin.name === "LayoutAnimation") report("VDN008", "LayoutAnimation uses its own timing and ignores the reduced motion setting.", node);
      else if (origin?.module === "react-native" && origin.name === "Alert") report("VDN030", `Alert.${method}() from react-native; use ${RAW_ELEMENTS.Alert}.`, node);
      else if (origin?.module === "react-native-reanimated" && /^(duration|delay|damping|stiffness|mass|springify|easing)$/.test(method) && (method === "springify" || method === "easing" || numbers(node.arguments[0]).length)) report("VDN008", `.${method}() writes motion by hand.`, { getStart: () => callee.name.getStart(source) });
      else if (method === "type" && themePath(callee.expression)?.length === 0) checkTypeCall(node);
      if (method === "createAnimatedComponent" && node.arguments[0]) { const base = imported(node.arguments[0]); if (base?.module === "react-native" && rawElement(base.name)) report("VDN030", `createAnimatedComponent(${base.name}) wraps a raw React Native control; use ${rawElement(base.name)}.`, node); }
    } else if (from?.module === "react-native" && /^(PlatformColor|DynamicColorIOS)$/.test(from.name)) { report("VDN001", `${from.name}() bypasses the theme.`, node); markColors(node); }
    if (isCallTo(node, "createBrand")) node.arguments.forEach(markColors); // The seed of a brand is a raw color by nature.
    if (isStyleSheet(callee, "create") || isCallTo(node, "createStyles")) {
      const table = objectOf(node);
      table?.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) styleObjects(property.initializer).forEach(scanStyle); });
    } else if (isCallTo(node, "useAnimatedStyle")) styleObjects(node).forEach(scanStyle);
  };
  const isVirtariModule = (module) => /^@virtari-packages\/native-/.test(module) || /(^|\/)(virtari|native-utils|lib\/utils)(\/|$)/.test(module);

  const windowWidth = (input, depth = 0) => {
    const node = strip(input);
    if (!node || depth > 5) return false;
    if (ts.isIdentifier(node)) {
      const binding = lookup(node);
      if (binding?.kind !== "variable" || !binding.init) return false;
      const init = strip(binding.init);
      return binding.path.length === 1 && binding.path[0] === "width" ? isWindow(init) : binding.path.length === 0 && windowWidth(init, depth + 1);
    }
    return ts.isPropertyAccessExpression(node) && node.name.text === "width" && isWindow(strip(node.expression));
  };
  const isWindow = (node) => (ts.isCallExpression(node) && (isCallTo(node, "useWindowDimensions") || (ts.isPropertyAccessExpression(node.expression) && node.expression.expression.getText(source) === "Dimensions"))) || (ts.isIdentifier(node) && lookup(node)?.kind === "variable" && Boolean(lookup(node).init) && lookup(node).path.length === 0 && ts.isCallExpression(strip(lookup(node).init)) && isWindow(strip(lookup(node).init)));

  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      const module = node.moduleSpecifier.text;
      const typeOnly = Boolean(node.importClause?.isTypeOnly);
      if (/^@virtari-packages\//.test(module) && context.sourceOwned) report("VDN031", `${module} is imported in a source-owned project.`, node);
      if (module === "@tabler/icons-react-native" && !typeOnly) report("VDN035", "The whole icon index is imported.", node);
      if (GLASS_MODULES.test(module) && !typeOnly) report("VDN026", `${module} is imported to draw glass by hand.`, node);
      return;
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) checkElement(node);
    else if (ts.isCallExpression(node)) checkCall(node);
    else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      if (isStyleSheet(node, "absoluteFill") || isStyleSheet(node, "absoluteFillObject")) report("VDN021", `StyleSheet.${node.name.text} takes this box out of the layout flow.`, node);
      else checkPath(themePath(node), ts.isPropertyAccessExpression(node) ? { getStart: () => node.name.getStart(source) } : node.argumentExpression);
    } else if (ts.isBindingElement(node) && ts.isIdentifier(node.name)) {
      const binding = lookup(node.name);
      if (binding?.element === node) checkPath(bindingPath(binding), node);
    } else if (ts.isBinaryExpression(node) && [K.LessThanToken, K.GreaterThanToken, K.LessThanEqualsToken, K.GreaterThanEqualsToken].includes(node.operatorToken.kind)) {
      for (const [side, other] of [[node.left, node.right], [node.right, node.left]]) {
        if (!windowWidth(side)) continue;
        const [entry] = numbers(other);
        if (entry) report("VDN014", `The window width is compared with ${entry.value}.${closest(entry.value, inventory?.data.breakpoints, (name) => `theme.breakpoint${/^\d/.test(name) ? `["${name}"]` : `.${name}`}`)}`, node);
      }
    } else if (ts.isVariableDeclaration(node) && node.type && /\b(View|Text|Image)Style\b/.test(node.type.getText(source)) && node.initializer) {
      const table = strip(node.initializer);
      if (/Record</.test(node.type.getText(source)) && ts.isObjectLiteralExpression(table)) table.properties.forEach((property) => { if (ts.isPropertyAssignment(property)) styleObjects(property.initializer).forEach(scanStyle); });
      else styleObjects(table).forEach(scanStyle);
    } else if (isFunction(node) && node.type && /\b(View|Text|Image)Style\b/.test(node.type.getText(source))) returned(node).forEach((value) => styleObjects(value).forEach(scanStyle));
    ts.forEachChild(node, visit);
  };
  visit(source);

  // Whatever is left: a hex or rgb() string anywhere else in the code.
  const leftovers = (node) => {
    if (ts.isStringLiteralLike(node) && !reportedColors.has(node) && !(ts.isImportDeclaration(node.parent)) && (/^#(?:[0-9a-f]{8}|[0-9a-f]{6})$/i.test(node.text.trim()) || /^(rgba?|hsla?|oklch|oklab|hwb)\s*\([\d\s.,%/deg]+\)$/i.test(node.text.trim())) && !isBrandObject(node)) report("VDN001", `The raw color ${node.text.trim()} is written in code.`, node);
    ts.forEachChild(node, leftovers);
  };
  leftovers(source);
  return strings;
}

/* ── Exceptions ──────────────────────────────────────────────────────────── */

function collectAllowances(text, starts, strings) {
  const allowances = new Map();
  const problems = [];
  for (const match of text.matchAll(/(\/\*|\/\/)[ \t]*virtari-allow\b([^\n]*)/g)) {
    if (strings.some(([from, to]) => match.index >= from && match.index < to)) continue;
    const { line, column } = locate(starts, match.index);
    const parsed = /^\s+(VDN\d{3})\s*:\s*(.+?)\s*$/.exec(match[2].split("*/")[0]);
    const words = parsed ? parsed[2].split(/\s+/).filter((word) => /\p{L}{2,}/u.test(word)).length : 0;
    if (!parsed || !RULES[parsed[1]] || parsed[1] === "VDN090" || words < 3) {
      problems.push({ offset: starts[line - 1] + column - 1, message: "virtari-allow needs exactly one rule ID and a reason of at least three words, on one line." });
      continue;
    }
    // A comment on its own line covers the next line; a trailing comment covers its own.
    const target = /^\s*\{?\s*$/.test(text.slice(starts[line - 1], match.index)) ? line + 1 : line;
    if (!allowances.has(target)) allowances.set(target, []);
    allowances.get(target).push({ rule: parsed[1], reason: parsed[2], line, used: false });
  }
  return { allowances, problems };
}

function lineStarts(text) {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) if (text.charCodeAt(index) === 10) starts.push(index + 1);
  return starts;
}

function locate(starts, offset) {
  let low = 0, high = starts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return { line: low + 1, column: offset - starts[low] + 1 };
}

/* ── Project ─────────────────────────────────────────────────────────────── */

function readJsonIfPresent(file) {
  try { return JSON.parse(readFileSync(file, "utf8")); } catch { return null; }
}

function isInside(child, parent) {
  const relative = path.relative(parent, child);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/** One file's text against every rule. `context` is what runCheck builds: the theme inventory and whether the project owns its Virtari source. */
export function checkText(ts, { absolute, file, text }, context, allow = true) {
  const findings = [], allowed = [];
  const starts = lineStarts(text);
  const found = new Map();
  const strings = checkSource(ts, { absolute, extension: path.extname(absolute), text }, context, (rule, message, offset) => {
    const position = locate(starts, Math.max(0, offset));
    const key = `${rule}:${position.line}:${position.column}:${message}`;
    if (!found.has(key)) found.set(key, { file, ...position, rule, name: RULES[rule].name, message, fix: RULES[rule].fix });
  });
  const { allowances, problems } = collectAllowances(text, starts, strings);
  const own = (offset, message) => findings.push({ file, ...locate(starts, offset), rule: "VDN090", name: RULES.VDN090.name, message, fix: RULES.VDN090.fix });
  for (const record of [...found.values()].sort((a, b) => a.line - b.line || a.column - b.column)) {
    const allowance = allow ? (allowances.get(record.line) ?? []).find((entry) => entry.rule === record.rule && !entry.used) : null;
    if (allowance) { allowance.used = true; allowed.push({ ...record, reason: allowance.reason }); }
    else findings.push(record);
  }
  for (const problem of problems) own(problem.offset, problem.message);
  if (allow) for (const entries of allowances.values()) for (const entry of entries) if (!entry.used) own(starts[entry.line - 1], `This virtari-allow ${entry.rule} comment matches no ${entry.rule} finding on the line it covers. It must be a one-line comment directly above that line; otherwise remove it.`);
  return { findings, allowed };
}

/**
 * Files already in memory, for tools such as an MCP server. Reads nothing but the
 * theme names: from `inventory`, or from native-tokens next to this script.
 */
export function checkSources({ files, ts, allow = true, inventory = readInventory(ts, path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages/native-tokens/src")) }) {
  const context = { inventory, sourceOwned: false }, findings = [], allowed = [];
  for (const { path: file, text } of files) {
    const result = checkText(ts, { absolute: file, file, text }, context, allow);
    findings.push(...result.findings);
    allowed.push(...result.allowed);
  }
  return { ok: findings.length === 0, files: files.length, findings, allowed, notices: inventory ? [] : ["No theme was found, so theme names could not be checked."] };
}

export function runCheck({ cwd = process.cwd(), paths = [], inventory: given = [], ignore = [], allow = true } = {}) {
  const root = path.resolve(cwd);
  const ts = loadTypeScript(root);
  const config = readJsonIfPresent(path.join(root, "virtari.json"));
  const target = config?.target ? path.resolve(root, config.target) : null;
  const notices = [];
  const inventory = findInventory(ts, root, target, given);
  if (!inventory) notices.push("No installed Virtari theme was found (virtari.json target or node_modules/@virtari-packages/native-tokens), so theme names could not be checked. Pass --inventory <directory>.");

  const ignored = [...ignore.map((entry) => path.resolve(root, entry)), ...(target ? [target] : [])];
  const files = [];
  const add = (absolute, explicit = false) => {
    const extension = path.extname(absolute);
    const reason = !EXTENSIONS.has(extension) ? "is not a file type the check reads"
      : /\.d\.[cm]?ts$|\.config\.[cm]?[jt]s$|\.(test|spec)\.[cm]?[jt]sx?$/.test(absolute) || path.basename(absolute) === "virtari-native-check.mjs" ? "is a declaration, config or test file"
      : ignored.some((entry) => isInside(absolute, entry)) ? "is ignored or part of the installed Virtari source" : null;
    if (reason) { if (explicit) notices.push(`${toPosix(path.relative(root, absolute))} was not checked: it ${reason}.`); }
    else files.push(absolute);
  };
  const walk = (directory, top) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) { if (!SKIP_DIRECTORIES.has(entry.name) && !(top && ROOT_SKIP_DIRECTORIES.has(entry.name))) walk(absolute, false); }
      else if (entry.isFile()) add(absolute);
    }
  };
  for (const entry of paths.length ? paths : ["."]) {
    const absolute = path.resolve(root, entry);
    if (!existsSync(absolute)) fail(`Path not found: ${entry}`);
    if (statSync(absolute).isDirectory()) walk(absolute, absolute === root);
    else add(absolute, true);
  }
  files.sort();
  if (!files.length) notices.push("No files were checked. Pass the directory that holds the application code.");

  const context = { inventory, sourceOwned: Boolean(config?.target) };
  const findings = [], allowed = [];
  for (const absolute of files) {
    const result = checkText(ts, { absolute, file: toPosix(path.relative(root, absolute)), text: readFileSync(absolute, "utf8") }, context, allow);
    findings.push(...result.findings);
    allowed.push(...result.allowed);
  }
  findings.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line || a.column - b.column || (a.rule < b.rule ? -1 : 1));
  return { ok: findings.length === 0, files: files.length, findings, allowed, notices, inventory: { tokens: Object.values(inventory?.groups ?? {}).reduce((sum, names) => sum + names.length, 0) } };
}

const HELP = `Virtari Native design-rule check

Usage:
  node scripts/virtari-native-check.mjs [path...] [--cwd <dir>] [--inventory <dir>]... [--ignore <path>]... [--no-allow] [--json] [--rules]

Reads application TypeScript and JSX for values and patterns that break the
Virtari Native design rules (design-rules.md). The installed Virtari theme is
the inventory of valid names and is not itself scanned. Exits 1 when any
finding remains.

  --inventory <dir>  Read theme names from this native-tokens source instead of
                     the virtari.json target or node_modules/@virtari-packages.
  --ignore <path>    Skip a file or directory. Repeatable.
  --no-allow         Ignore virtari-allow comments (for audits).
  --rules            Print every rule ID with its fix and exit.
  --json             Machine-readable output.

Exception syntax, on the same line or the line above:
  // virtari-allow VDN021: chart cursor follows the finger inside the canvas
One comment, one rule ID, one finding, and a reason of at least three words.`;

export function runCli(argv) {
  const options = { cwd: process.cwd(), paths: [], inventory: [], ignore: [], allow: true, json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--cwd" || argument === "--inventory" || argument === "--ignore") {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) fail(`${argument} requires a value.`);
      if (argument === "--cwd") options.cwd = value;
      else options[argument.slice(2)].push(value);
      index += 1;
    } else if (argument === "--no-allow") options.allow = false;
    else if (argument === "--json") options.json = true;
    else if (argument === "--help" || argument === "-h") return console.log(HELP);
    else if (argument === "--rules") {
      for (const [id, rule] of Object.entries(RULES)) console.log(`${id}  ${rule.name}\n        ${rule.fix}`);
      return undefined;
    } else if (argument.startsWith("--")) fail(`Unknown option: ${argument}`);
    else options.paths.push(argument);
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
    console.log(`\n${result.ok ? "Virtari check passed" : `Virtari check failed: ${result.findings.length} finding${result.findings.length === 1 ? "" : "s"}`} in ${result.files} files (${result.allowed.length} allowed exception${result.allowed.length === 1 ? "" : "s"}; inventory: ${result.inventory.tokens} tokens).`);
  }
  if (!result.ok) process.exitCode = 1;
  return undefined;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.isUserError ? error.message : error.stack ?? error.message);
    process.exitCode = 1;
  }
}

```