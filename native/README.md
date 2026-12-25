# Virtari Native

Virtari for React Native and Expo. The same components, parts, props and tokens as the web packages, rewritten for touch: springs, controls you can grab and drag, finger-sized targets, safe areas, the keyboard, right-to-left and real Liquid Glass on iOS 26.

`@virtari-packages/react-tabs` is `@virtari-packages/native-tabs`. If you know one, you can guess the other. Where a phone has a better idiom, the native one uses it, and the component's skill says so.

Needs Expo SDK 58 or React Native 0.88 with the New Architecture, React 19, Reanimated 4 and Gesture Handler 3. Earlier versions are not tested.

## Install

### As source in your app

The [Virtari CLI](../packages/cli) copies editable source into the project. In the root of an Expo app:

```sh
npx virtari init --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json
npx virtari add button card layout input
npx expo install --fix
```

`init` saves the registry address in `virtari.json`, so `add`, `list` and `diff` use it from then on. Without `--registry`, in a project that depends on `react-native` or `expo`, it looks for the native registry of its own release. It also adds the [AI skills](#ai-tools) for React Native, the React Native contract in `AGENTS.md` and the rule checker. `npx virtari list` shows the names.

`virtari-all` installs every component and foundation item, including the ones that bring a large library (charts, the phone input, the date picker). It does not install a surface mode other than tonal, which you add with `surface-<mode>`, and it does not install `virtari-ai`.

Import from the copied source:

```tsx
import { VirtariProvider } from "./src/virtari/lib/core";
import { Button } from "./src/virtari/components/button";
```

### As packages

Not available yet. `native/` is a separate workspace that the release workflow does not cover, so `@virtari-packages/native-*` is not on a registry. Install the source with the CLI, as above. Examples that import from `@virtari-packages/native-*` work the same from the copied source.

## Provider

Put one at the root. It includes `GestureHandlerRootView` and `SafeAreaProvider`.

```tsx
import { VirtariProvider } from "@virtari-packages/native-core";

export default function App() {
  return (
    <VirtariProvider theme="system">
      <Home />
    </VirtariProvider>
  );
}
```

| Prop | Values | Default |
| --- | --- | --- |
| `theme` | `system`, `light`, `dark`, `dark-oled` | `system` |
| `surfaceStyle` | a mode object: `bordered`, `elevated`, `glass` or `liquidGlass`, each from its own package (see below) | tonal |
| `radius` | `sharp`, `soft`, `round`, `pill` | `soft` |
| `density` | `touch`, `compact` (the web's pointer sizes, for tablets with a trackpad) | `touch` |
| `dir` | `ltr`, `rtl` | the device's direction |
| `motion` | `system`, `full`, `reduced` | `system` |
| `colors`, `fonts` | see below | |

A screen that the system presents in its own window, such as a native modal route, needs a `<PortalHost>` around its content. Otherwise overlays opened there appear behind it.

## Theming

```tsx
const theme = useTheme();
<View style={{ gap: theme.spacing.stackGap, padding: theme.spacing.slotGap }} />
```

Names follow the web tokens: `--vds-color-text-muted` is `theme.color.textMuted`, `--vds-space-2-5` is `theme.space[2.5]`. `createStyles((t) => ({ … }))` builds shared styles once per theme. `ThemeScope` changes the theme for one part of a screen.

[docs/design-rules.md](docs/design-rules.md) has every lookup table, the recipes and the layout rules.

## Brand

```tsx
import { createBrand } from "@virtari-packages/native-color-engine";

const brand = createBrand({ primary: "#7c3aed" });

<VirtariProvider colors={brand}>
```

`createBrand` works out every role that follows the primary color, for light, dark and OLED, and keeps text and solids readable. Create it outside a component or in `useMemo`. For single changes pass role names: `colors={{ primarySolid: "#7c3aed", onPrimary: "#ffffff" }}`, or one map per scheme.

## Surface modes

Tonal is the default and part of the tokens. Every other mode is a package and a registry item of its own, so an app ships only the mode it uses:

| Mode | Source install | Package | Export |
| --- | --- | --- | --- |
| tonal | part of `virtari-base` | `@virtari-packages/native-tokens` | `tonal` |
| bordered | `npx virtari add surface-bordered` | `@virtari-packages/native-surface-bordered` | `bordered` |
| elevated | `npx virtari add surface-elevated` | `@virtari-packages/native-surface-elevated` | `elevated` |
| glass | `npx virtari add surface-glass` | `@virtari-packages/native-surface-glass` | `glass` |
| liquid-glass | `npx virtari add surface-liquid-glass` | `@virtari-packages/native-surface-liquid-glass` | `liquidGlass` |
| crystal-glass | `npx virtari add surface-crystal-glass` | `@virtari-packages/native-surface-crystal-glass` | `crystalGlass` |

`npx virtari init --surface <mode>` does it in one step. The source lands in `src/virtari/surfaces/<mode>`. Pass the mode to the provider:

```tsx
import { liquidGlass } from "@virtari-packages/native-surface-liquid-glass";

<VirtariProvider surfaceStyle={liquidGlass}>
```

`ThemeScope` takes the same prop for one large region. `theme.surfaceStyle` reports the mode's name. An app whose people can switch modes installs each one it offers.

`glass` needs `expo-blur`; `liquidGlass` and `crystalGlass` need `expo-glass-effect` and `expo-blur` (`npx expo install expo-blur expo-glass-effect`). `glass` blurs panels, bars and overlays. `liquidGlass` makes everything glass, with a lit rim. `crystalGlass` is lighter on a phone: moving selections, bars and overlays stay live, and buttons, fields and cards hold still while the page scrolls. They bend the page again when it rests on Android 13 and later, and are a tint with a shine and a lit rim elsewhere. A blur costs the most in long lists, so measure `glass` and `liquidGlass` on your slowest device.

| Device | `glass` | `liquidGlass` | `crystalGlass` |
| --- | --- | --- | --- |
| iOS 26 and later | a blur under a tint that keeps text readable | the system's Liquid Glass | the same for bars, overlays and the drop, light glass for the rest |
| Earlier iOS, web | a blur under the tint | a blur under a clear tint with a lit rim | the same for bars and overlays, light glass for the rest |
| Android 13 and later | a nearly opaque tint, no blur | a bending lens | the same, and what scrolls keeps its picture while it moves |
| Android 12 | a nearly opaque tint, no blur | a blur | the same for bars and overlays, light glass for the rest |
| Earlier Android | a nearly opaque tint, no blur | a nearly opaque tint | the same for bars and overlays, light glass for the rest |
| Reduce Transparency or higher contrast on | solid surfaces | solid surfaces | solid surfaces |

## Fonts

Without `fonts`, text uses the system font. The Virtari typefaces are an optional package, `native-fonts` (`npx virtari add fonts`): Geist for Latin, Geist Mono for code, Vazirmatn for Persian and Readex Pro for Arabic, all under the SIL Open Font License 1.1. It holds names and a loader. The files come from `@expo-google-fonts/*`, one import per weight, so an app ships only what it imports:

```tsx
import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { GeistMono_400Regular } from "@expo-google-fonts/geist-mono/400Regular";
import { useVirtariFonts } from "@virtari-packages/native-fonts";

const fonts = useVirtariFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, GeistMono_400Regular }, language);
return <VirtariProvider fonts={fonts}>…</VirtariProvider>;
```

Text is drawn in the system font until the files are ready, never hidden. `fontsFor(language)` picks by language, not direction: Readex Pro for `ar`, Vazirmatn for `fa`, Geist for the rest. Pass the Vazirmatn or Readex Pro files only in an app that has that language; the hook loads a family only while its language is active.

| Four weights | Geist | Geist Mono | Vazirmatn | Readex Pro |
| --- | --- | --- | --- | --- |
| Size in the app | 363 kB | 406 kB (101 kB for 400 alone) | 508 kB | 401 kB |

For no change of face at start, embed the same files with the `expo-font` config plugin in a development or store build. iOS takes the family from the file; Android needs it declared:

```json
["expo-font", {
  "ios": { "fonts": ["node_modules/@expo-google-fonts/geist/400Regular/Geist_400Regular.ttf", "node_modules/@expo-google-fonts/geist/600SemiBold/Geist_600SemiBold.ttf"] },
  "android": { "fonts": [{ "fontFamily": "Geist", "fontDefinitions": [
    { "path": "node_modules/@expo-google-fonts/geist/400Regular/Geist_400Regular.ttf", "weight": 400 },
    { "path": "node_modules/@expo-google-fonts/geist/600SemiBold/Geist_600SemiBold.ttf", "weight": 600 }
  ] }] }
}]
```

Then `fonts={fontsFor(language)}` is enough. The family names are `Geist`, `Geist Mono`, `Vazirmatn` and `Readex Pro`.

React Native draws a `Text` in one family and has no per-script fallback list. Geist has no Arabic-script letters, so Persian or Arabic inside a Latin-language app comes from the system font. In a Persian or Arabic app, Latin letters and digits come from Vazirmatn or Readex Pro, not from Geist as on the web. Readex Pro has no Persian letters. For an Arabic passage in another language, wrap it in `<ThemeScope fonts={{ sans: readexPro }}>`.

Your own typeface: load it with `expo-font` and name it, as one family with a face per weight, or as one name per weight:

```tsx
<VirtariProvider fonts={{ sans: { normal: "Brand-Regular", medium: "Brand-Medium", semibold: "Brand-SemiBold", bold: "Brand-Bold" } }}>
```

Android does not make bold out of a regular file. Persian and Arabic need a font that has those letters.

## Right-to-left

The provider follows the device, or takes `dir="rtl"`. Layout mirrors by itself with `start` and `end` styles. Directional icons take `directional`. For your own gestures and transforms, read `useDirection()`. Changing `dir` while the app runs mirrors Virtari and plain views; parts drawn by the system, such as the back swipe, follow the app's own setting (`I18nManager`) after a restart.

## AI tools

`npx virtari init` does all of it: the skills, the `virtari-ai` item, a managed Virtari Native block in `AGENTS.md` and a `CLAUDE.md` that points to it. In a project that was set up with `--no-skills`, or before the CLI did this:

```sh
npx virtari skills add
npx virtari add virtari-ai
```

`add virtari-ai` writes the full contract into the managed block that `skills add` made, so nothing is pasted by hand. A block pasted from `src/virtari/ai/AGENTS.md` earlier is replaced by the managed one.

The skills come with the CLI and land in `.agents/skills`: the area and foundation skills, and the skill of each component as it is installed. `npx virtari skills add --area react-native` installs every native skill at once. Start with `virtari-react-native`; there is one per component as `virtari-native-<name>`, one per foundation as `virtari-foundation-native-<name>`. The `virtari-ai` item adds the design-rule checker, `src/virtari/ai/virtari-native-check.mjs`, and the project contract for React Native. Optional: merge `src/virtari/ai/claude-settings.json` into `.claude/settings.json`, and the check runs after every edit.

Run the check yourself and in CI:

```sh
npx virtari check
```

In a React Native project that command runs `src/virtari/ai/virtari-native-check.mjs` with the same options, so `node src/virtari/ai/virtari-native-check.mjs` is the same check without the CLI. The web rules (`VDS`) are never run on native code; without the checker installed the command says so and fails. It exits 1 on any finding. It needs the project's `typescript`, which Expo's TypeScript template has. `--rules` lists the rules, `--json` prints data, `--no-allow` ignores exceptions.

## Size

Metro ships every module that an import reaches, used or not, so what an app imports is what it weighs. Measured with `node scripts/measure-bundle.mjs`: a production bundle for iOS, minified, before Hermes compiles it. Android is within 1%.

| App | Bundle | Of which Virtari |
| --- | --- | --- |
| Expo alone | 931 kB | |
| `VirtariProvider` and a `Button` | 2,107 kB | 87 kB |
| 18 common components: forms, tabs, a sheet, menus, toasts | 2,405 kB | 377 kB |

The step from Expo alone to the first component is the libraries every component stands on: Reanimated (639 kB), Gesture Handler (191 kB), `react-native-svg` (122 kB) and Worklets (109 kB). After that a component costs what its own source costs. Four packages bring a library with them, so add them only where they are used:

| Package | Adds | Mostly |
| --- | --- | --- |
| `native-charts` | 1,190 kB | `victory-native`, Skia |
| `native-phone-input` | 311 kB | `libphonenumber-js` |
| `native-date-picker` | 138 kB | `@internationalized/date` |
| `native-language-picker` | 129 kB | the select, the menu and the flags |

`node scripts/measure-bundle.mjs --each` prints every package.

- Add single items (`npx virtari add button`), not `virtari-all`, and only the surface mode the app ships.
- Import each icon by itself. The index of `@tabler/icons-react-native` loads thousands.
- Every package declares `sideEffects: false`. Expo's tree shaking (`EXPO_UNSTABLE_TREE_SHAKING=1` with `EXPO_UNSTABLE_METRO_OPTIMIZE_GRAPH=1`, still experimental in SDK 58) took the provider-and-button bundle from 2,103 kB to 1,878 kB here. That bundle was not run on a device.
- Write `colors` and `fonts` however is convenient: the provider keeps the same theme for the same values, so a new object with the same content does not render the app again.

## Limits

- The components are checked in Chromium through React Native Web and with Jest. Try blur, shadows, haptics, screen readers and the feel of gestures on real devices before a release.
- Android has no glass blur.
- Theme values are fixed when the package is built. They do not follow a web stylesheet.
- Flow editors, rich text editors and other parts that depend on a browser are reduced or missing. Each component's skill lists its limits.
- React Native Web is used for previews. Use the `react-*` packages for a website.

## Work on it

See [AGENTS.md](AGENTS.md). MIT licensed, with [third-party notices](THIRD_PARTY_NOTICES.md).
