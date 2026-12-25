---
name: virtari-react-native-review
description: Use when reviewing, auditing or repairing React Native or Expo interface built with Virtari Native, or when components overlap, clip, ignore dark mode, break in right-to-left or feel wrong under the finger; a search list for the mistakes plus the checks that need a running app.
---

# Review a Virtari Native interface

## 1. Find the mistakes that can be found in text

Run `node src/virtari/ai/virtari-native-check.mjs --no-allow` in the project first, or with the MCP server pass the files to `check_code` with `platform: "react-native"` and `ignoreExceptions: true`. It reports every rule below with the file, the line and the fix. Where the checker is not installed, run these searches over the application source (not over `node_modules` or the Virtari Native packages). Each hit is a finding unless the line is inside a component's `.tokens.ts` file.

| Search for | Finding | Replace with |
| --- | --- | --- |
| `#` followed by 3 to 8 hex digits, `rgb(`, `rgba(`, `hsl(` | raw color | a role on `theme.color` |
| `padding`, `margin`, `gap`, `top`, `bottom` followed by a number | raw spacing | `theme.space[n]` or a `theme.spacing` role |
| `fontSize:` or `lineHeight:` followed by a number | raw type | `theme.type(size, weight)` or the `Text` props |
| `borderRadius:` followed by a number | raw radius | `theme.radius.<role>` |
| the same `theme.radius` role on a container and on the part lying in its corner | corners that do not follow each other, or a card rounder than the surface around it allows | `useCorner(role)` in the part, `CornerInside` around the children of the surface |
| `shadowColor`, `elevation:` followed by a number | hand-made shadow | `Surface`, or `theme.elevation` |
| `TouchableOpacity`, `TouchableHighlight`, `Pressable` imported from `react-native` | pressable without Virtari feedback | `Pressable` from `@virtari-packages/native-primitives`, or a Virtari component |
| `marginLeft`, `marginRight`, `paddingLeft`, `paddingRight`, `left:`, `right:`, `textAlign: "left"` | breaks right-to-left | `marginStart`, `paddingEnd`, `start`, `end`, and no fixed text alignment |
| `position: "absolute"` | content taken out of the flow | a row or column with `gap`; an overlay part for anything that floats |
| `height:` on a view that contains text | text will clip when it grows | `minHeight` |
| `allowFontScaling={false}`, `maxFontSizeMultiplier` | blocks large text | remove it and let the layout grow |
| `withTiming(` or `withSpring(` with literal numbers, `duration:` followed by a number | raw motion | `springTo`, `fadeTo` and the theme's durations |
| `BlurView`, `expo-blur` | hand-made glass | `Surface`, with `glass` set on the provider |
| `<Text` imported from `react-native` | text without the theme's type and color | `Text` or `Heading` from `@virtari-packages/native-text` |
| `size=` on an `Icon` in a button, a field, a `Heading` or another component with text, or an `Icon` in a row with a `Text` | an icon that does not fit its text | no `size`; beside a text, its `leftSection` |
| a `Pressable` or icon button without `accessibilityLabel` and without visible text | unnamed control | add the label through a prop |

| ID | Fails on | Do instead | Checked by |
| --- | --- | --- | --- |
| VDN001 | hex, `rgb()`, `hsl()`, a gradient string or a named color in styles, color props or anywhere in code; `PlatformColor` and `DynamicColorIOS` | a color role from the tables above | node src/virtari/ai/virtari-native-check.mjs |
| VDN002 | literal numbers in margin, padding, gap or insets, also added to an inset or a token; strokes other than 1 and 2; a token scaled by an arbitrary factor; a raw `gap` or `padding` prop | a spacing role or `theme.space` | node src/virtari/ai/virtari-native-check.mjs |
| VDN003 | literal numbers in width, height, their minimum and maximum, and `flexBasis`; a numeric `size` prop on a Virtari component | `theme.size`, `theme.layout`, a size prop, `%` or `flex` | node src/virtari/ai/virtari-native-check.mjs |
| VDN004 | any literal radius, in a style or a `radius` prop | a `theme.radius` role | node src/virtari/ai/virtari-native-check.mjs |
| VDN005 | a hand-written `boxShadow` or `filter`, and the `shadow*` and `elevation` styles with literal values | `Surface` or `theme.elevation` | node src/virtari/ai/virtari-native-check.mjs |
| VDN006 | literal font size, line height, weight, family or letter spacing; numbers given to `theme.type()` | `Text`, `Heading`, `theme.type()` | node src/virtari/ai/virtari-native-check.mjs |
| VDN007 | any layer number other than `0`, `1`, `-1` | a `theme.layer` role | node src/virtari/ai/virtari-native-check.mjs |
| VDN008 | `withTiming` or `withSpring` with literal numbers, an easing or no config; literal delays and durations; endless `withRepeat`; `Animated` and `LayoutAnimation` from react-native | `springTo`, `fadeTo` | node src/virtari/ai/virtari-native-check.mjs |
| VDN010 | a theme name that is not installed, such as `theme.color.foo`, an unknown spring or an unknown role in `colors` | a real name; the checker suggests the closest | node src/virtari/ai/virtari-native-check.mjs |
| VDN014 | comparing the window width with a number | `theme.breakpoint` | node src/virtari/ai/virtari-native-check.mjs |
| VDN015 | `theme.palette` and numbered color steps | a semantic color role | node src/virtari/ai/virtari-native-check.mjs |
| VDN020 | `marginLeft`, `paddingRight`, `left`, `right`, `borderTopLeftRadius`, `textAlign: "left"` | start and end | node src/virtari/ai/virtari-native-check.mjs |
| VDN021 | `position: "absolute"`, `StyleSheet.absoluteFill` | layout primitives and overlay components | node src/virtari/ai/virtari-native-check.mjs |
| VDN022 | negative margins, negative insets, a fixed `translateX` or `translateY` | change the parent's gap or padding role | node src/virtari/ai/virtari-native-check.mjs |
| VDN025 | `surfaceStyle` on a `ThemeScope` around a single card, field or control | set the mode once, on the app or a large region | node src/virtari/ai/virtari-native-check.mjs |
| VDN026 | importing `expo-blur`, `expo-glass-effect` or another blur package; `backdropFilter` | `Surface`, and a glass mode on the provider: `surfaceStyle={glass}` | node src/virtari/ai/virtari-native-check.mjs |
| VDN027 | a horizontal `TabsList` or `SegmentedControl` directly under another one, or first in the panel of horizontal tabs | one selector, and the second level as in "One level of selection" | node src/virtari/ai/virtari-native-check.mjs |
| VDN030 | `Text`, `TextInput`, `Pressable`, `Touchable*`, `Switch`, `Modal`, `Button`, `Alert`, `ActivityIndicator` or `SafeAreaView` from react-native; control roles and press handlers on a `View` or a `Text` | the Virtari component | node src/virtari/ai/virtari-native-check.mjs |
| VDN031 | importing `@virtari-packages/*` in a project that has `virtari.json` | import from the local target | node src/virtari/ai/virtari-native-check.mjs |
| VDN032 | a field with no `Field` around it and no `accessibilityLabel`; an icon-only or empty button with no `accessibilityLabel` | a `Field` with a label, or `accessibilityLabel` | node src/virtari/ai/virtari-native-check.mjs |
| VDN033 | `allowFontScaling={false}`, `maxFontSizeMultiplier` below 2 | let the box grow | node src/virtari/ai/virtari-native-check.mjs |
| VDN034 | a fixed `height` on a box that holds text, except scrollers | `minHeight` with a size role | node src/virtari/ai/virtari-native-check.mjs |
| VDN035 | importing from `@tabler/icons-react-native` itself | import each icon by its own path | node src/virtari/ai/virtari-native-check.mjs |
| VDN036 | words directly inside a `View`, `ScrollView` or `Surface`, which crash the app | `Text` or `Heading` | node src/virtari/ai/virtari-native-check.mjs |
| VDN037 | `size` on an icon inside a component that has text: `Button`, `Toggle`, `TabsTrigger`, `SegmentedControlItem`, `Chip`, `Badge`, `NavItem`, `InputIcon`, menu and select items, `Heading`, `Text`, `CardTitle`, `AlertIcon` and the like | leave the size out; the component sets it. Beside a heading or a text, use its `leftSection`. See "Icons beside text" | node src/virtari/ai/virtari-native-check.mjs |
| VDN090 | a `virtari-allow` comment with no rule ID, more than one rule ID, a reason shorter than three words, or no matching finding | write the reason, or delete the comment | node src/virtari/ai/virtari-native-check.mjs |

## 2. Check with the app running

| Setting | What must hold |
| --- | --- |
| Dark, and dark OLED | every surface and text changes; nothing stays light |
| Right-to-left | rows mirror, chevrons and progress point the other way, swipe gestures follow |
| Largest text size | nothing clips or overlaps; rows grow taller |
| Reduced motion | nothing slides or bounces; fades may remain |
| The app's surface style, and glass with reduced transparency on | surfaces still separate from the background, text stays readable |
| Small phone and tablet | no sideways scroll, no content under the notch or home indicator, a readable column width on the tablet |
| Keyboard open | the focused field and the primary action are visible |
| Screen reader | every control announces a role, a name and its state, in a sensible order |

## 3. Repair order

1. Layout: remove absolute positioning and fixed heights, rebuild with rows, columns and `gap`.
2. Pressables and text: replace with the Virtari parts, which fixes feedback, target size and type at once.
3. Values: replace each literal with the theme role. Choose by meaning, not by which number matches.
4. Accessibility names and states.

## Report

Say how many findings of each kind were found and fixed, what remains and why, which settings were looked at on which device or simulator, and what could not be run. Never report a visual check that was not made.
