---
name: virtari-native-surface-liquid-glass
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-surface-liquid-glass in a React Native or Expo app. The liquid glass surface mode for Virtari Native: clear glass with a lit rim on cards, bars, overlays and controls. The system's Liquid Glass on iOS 26, a thin blur before it, a lens on Android and a toned backdrop on the web."
---

# @virtari-packages/native-surface-liquid-glass

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-surface-liquid-glass`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-surface-liquid-glass`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Pass a mode to the provider: <VirtariProvider surfaceStyle={liquidGlass}> or surfaceStyle={crystalGlass}>. It brings its material, its lens and glass controls, so Surface, ControlGlass and the components draw it by themselves. They are two choices: use the one the person named, and never put crystalGlass in the place of liquidGlass because of the device. When nobody named one, ask, or take crystalGlass for an app with long lists.
- The package holds two modes with the same shapes, inks and motion: Liquid glass (liquidGlass, `theme.surfaceStyle` is "liquid-glass") and Crystal glass (crystalGlass, "crystal-glass"). Liquid glass is live on every piece and every device. In crystal glass the drop of a held or travelling selection, bars and what opens over the page (menu, toast, dialog, sheet) are the live glass of liquidGlass. What scrolls with the page (buttons, fields, tracks, cards) holds still. On Android 13 and later it is the same lens over a picture that is kept while things move, taken again 120 ms after they rest and faded in over 120 ms. A press still lights it. On iOS, Android 12 and older, and the web nothing can hold a picture, so it is the tint at the contrast floor with a shine from the top and a lit rim.
- liquidGlass makes every piece live. On Android each glass in view is then recorded and shaded again in every frame of a scroll. Use it for a page that does not scroll, or a device you have measured.
- The web edition uses the same two names, Liquid glass and Crystal glass.
- Six pieces. A control (button, field, track) is the clearest, and so is a bar. A card lies on the page. What opens over the page is frosted: a pane (menu, popover) covers the least, a notice (toast) more, a sheet (dialog, drawer) the most. Surface picks the piece from its role, where navigation is a bar and an overlay a pane, and its piece prop names another; ControlGlass is always a control. Give a Surface with role navigation that scrolls with the page piece="control".
- iOS 26 and later: GlassView in the regular style, with the theme's scheme forced and the surface color as its tint at 35% for a control, 20% for a card, 30% for a pane, 36% for a notice and 40% for a sheet (LIQUID_OPTICS.system). The glass rounds itself from the radii and is never clipped, so its rim and its shadow stay whole.
- iOS before 26: BlurView at intensity 20 to 60 (LIQUID_OPTICS.blur) on the ultra thin system material, under the tint of the floor, with the rim drawn as three inset shadows: bright at the top left, 60% of that at the lower right, and a faint glow inside.
- Android: AndroidGlassView draws the lens on Android 13 and later and a blur on Android 12. Where androidGlass is "none" the tint is nearly opaque (94%), as before.
- Android needs no wrapper around the page. Each glass works out what lies behind it from the view tree in painter's order (every ancestor's background and the views it paints before the glass) and records that into a display list of its own; the lens runs on it as a RenderEffect with an AGSL program per piece. Nothing is copied to a bitmap, and a change deep inside a view behind the glass shows without recording again.
- Android: one pre-draw listener per window asks every visible glass whether what lies behind it changed, and only those record again. Nothing runs at rest, glass out of sight is skipped, and a lens at lift 0 draws nothing. A scroll records each live glass in view once a frame, on the UI thread: about 16 in a list of cards with a button in each, and one, the bar, in crystal glass. Held glass is live while it comes into view, and recorded again when things rest (or about once a second while something never rests), and is only moved in between. Light glass is never asked, and is drawn once.
- Android holds the contrast in the lens, not in the tint: light glass lifts what is darker than a luminance of 0.33 behind it, dark glass lowers what is brighter than 0.105, and the rest passes clear (GLASS_TONE, glassTone). A control carries 14% of the surface color, a card 20%, a pane 62%, a notice 70% and a sheet 74% (ANDROID_GLASS_COVER), the last three over a blur of 12, 14 and 18 dp; the opacity of the tint passed in is not used. test/androidTone.test.ts holds text and 88% ink to 4.5:1 over 2,700 backdrops, with dyes, and checks the Kotlin constants against the TypeScript ones. Android 12 has no curve: 62% of the surface color in light and 74% in dark over a 12 dp blur.
- Android: an interactive glass takes the light of a press where the touch lands when the touch reaches the glass layer, and at its center when `pressed` is passed. Dark glass takes that light under the tone curve, so its label stays readable. `still` turns the light off.
- The native side is the Expo module VirtariLiquidGlass in android/ (expo-module.config.json). It is linked when the app depends on this package and is rebuilt. In Expo Go, or before a rebuild, androidGlass is "none" and nothing throws.
- Web (the example app): one view with backdrop-filter blur(6px to 18px) saturate() and the tone curve of the web kit (contrast(0.22) brightness(1.7) in light, contrast(0.35) brightness(0.3) in dark), the same tints as Android, and the same rim.
- Text on liquid glass is the text color, and muted, subtle and placeholder text and icons are 88% of it, as on the web (GLASS_MUTED_INK in native-core). Surface does this for its children; a control takes its colors from useGlassTheme(on) or wraps children in GlassInk. Hierarchy comes from size and weight.
- The mode is round, as on the web: capsule buttons, one-line fields and tracks, 24 point boxes of text and 28 point cards. A radius given to VirtariProvider wins over all of it.
- Android: where text lies under a control or a card, the glass takes more of its color and a small blur (55% and 5 dp, 70% and 7 dp, ANDROID_GLASS_OVER_TEXT), eased in and out, so two texts are never read at once. The lens never frosts.
- The contrast floor, held by test/contrast.test.ts over black, white, grey, six strong colors, the primary, the danger color and the canvas: the tint alone keeps text and 88% ink at 4.5:1 at 56% in light and 72% in dark (LIQUID_FLOOR). That is what iOS before 26 blends, and what the table's fill holds. On the web the tone curve holds it with the lighter tint, with a dye of 30% too. Android without a lens holds 7:1. Light glass is that tint under a shine, and the test counts the shine.
- Apple's to hold, not ours: on iOS 26 the tone of the regular glass. Apple says regular adjusts the luminosity of what is behind it and stays legible in any context, that large glass keeps its scheme and that small glass may flip between light and dark. We cannot compute its blend. Our text is not in the glass's content view, so it does not get the system's vibrancy: the tint is what ties the glass to the theme's scheme. Check the three tints on a device over a photo before shipping.
- A dye (ControlGlass dye, for a selected or soft state) is mixed into the tint as one color on every system. On iOS 26 it becomes the glass's tintColor, which the system maps to tones of what is behind it.
- The table has no border and no rim on glass: the system's glass and the Android lens light their own rim, and the others draw it in the material, over the tint. A card casts a soft low shadow (0 6 16 -4), a bar a longer one, an overlay a wide one (0 16 36 and 0 26 56). On iOS 26 the low shadows of cards and bars are left to the system's glass, so nothing is cast twice. A card of crystal glass is not made of it, so its shadow is ours on every system.
- LiquidLens is the drop a held or travelling selection becomes. It takes lift, a Reanimated shared value from 0 to 1, lies above the labels, takes no touches and is hidden from screen readers. On iOS 26 it is a clear GlassView that is mounted when lift passes 0.02, made and unmade by the system's own animation, and removed at rest: two renders a lift, none per frame. On Android 13 and later it is the lens piece. Elsewhere it is drawn: rim, a red and a blue edge, a glow and a shadow, with nothing over the middle, and its opacity follows lift on the UI thread.
- Reduce Transparency and high contrast give the tonal table with a border: theme.surface.*.kind is "solid", no glass is drawn and useGlassLens() returns null.
- hasSystemGlass tells whether the system draws real Liquid Glass, and androidGlass which of lens, blur or none Android draws.
- Performance, for people and agents. Every piece of live glass is a live backdrop effect that the system redraws whenever something moves behind it. Keep at most about 12 live pieces on screen, and 6 on Android 12 and on iOS before 26, where each is a blur.
- Performance: glass is never nested. A Surface inside a Surface is painted in its opaque stand-in, and a control on a glass surface draws no glass of its own (useControlGlass() is false there). Do not work around that.
- Performance: rows of a list, chips, badges, table cells and tooltips are not glass. Put the list on one glass surface, or leave the rows plain over the canvas. Never render a Surface or a glass control per row of a FlatList.
- Performance: do not animate the size of glass every frame. Move it with a transform. Do not put an opacity below 1 on glass or on a parent of it for longer than a fade.
- Install expo-glass-effect 58.0.5 or later, expo-blur and react-native-reanimated with npx expo install. The package depends on native-surface-glass for the opaque Android tint and the color helpers.

## Known limits and mistakes to avoid

- Do not draw GlassView or BlurView yourself. Surface and ControlGlass keep the contrast floor, the one-glass-deep rule and the reduced transparency setting.
- Do not use the clear style under text. Apple gives clear no adaptation and asks for a 35% dimming layer under it. Only the lens is clear, and nothing is written on the lens.
- On iOS 26, glass under an opacity below 1 is not drawn the way Apple intends, and under about 0.02 it is not drawn at all. expo-glass-effect waits until the parent is visible before it installs the effect (58.0.2) and survives recycled parents (58.0.5), so the fades of Dialog, Popover, Sheet and Toast show their glass. Older versions leave the glass out for the whole session.
- isInteractive is passed to the system's glass, but a glass layer takes no touches, so the system's own press response does not run. The press motion of a control is the control's.
- Do not add overflow: "hidden" or a border to a view to round glass. The radius goes to Surface or ControlGlass. A drawn border on liquid glass doubles the rim.
- Corners that differ between start and end are resolved with the device's direction (I18nManager), as expo-glass-effect does. A ThemeScope with another direction than the device does not mirror them.
- theme.surface.*.border and .rim are null on liquid glass, and .shadow can be null for a card or a bar. Code that falls back to a border color when border is null draws a line the mode does not want.
- Held glass shows the page as it was when it last rested. Over a fixed photo or gradient it is out of place while the page scrolls, and right again once it rests.
- Over a plain canvas the mode shows little and still costs a material per surface. Use it over colorful, moving content.
- The web path is for the example app. It shows the tone and the rim, not the bend.
- surfaceStyle takes the object, not the name. createTheme throws on a string.
- Android: the picture behind a glass holds each ancestor's background and the siblings painted before it. It does not hold what an ancestor draws itself besides its background, the shadow of an `elevation`, or a sibling that paints more than 32 dp outside its own box. An ancestor's opacity is not applied to the picture.
- Android: glass inside a native Modal sees only that window. What the other window shows behind it is not in the picture.

Related package IDs: `native-core`, `native-surface-glass`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
