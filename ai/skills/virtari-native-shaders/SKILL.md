---
name: virtari-native-shaders
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-shaders in a React Native or Expo app. Themed backgrounds and textures drawn on the graphics chip with Skia, with the same shaders, palettes and props as the web pack."
---

# @virtari-packages/native-shaders

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-shaders`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-shaders`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-shaders`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Wrap content, <Shader shader={mesh}><Hero /></Shader>, or put <Shader shader={mesh} fill /> first inside a Card or any other parent so it lies behind the rest. Give a wrapping shader its size with style or with its content.
- Import each shader by name from the package, such as mesh. Only the ones you import are bundled and compiled.
- palette takes a name from SHADER_PALETTES, which follows the theme in light, dark and OLED and turns to the hues of the primary and accent colors, or one to four theme colors from faint to strong, such as [theme.color.primaryBg, theme.color.primarySolid].
- strength is quiet, soft or vivid, or a number from 0 to 1. Keep quiet under body text. fade melts one edge, or all four with edges, into the surface behind.
- The ground is the canvas, or the panel color with fill. On any other surface pass ground with that surface's theme color, so weak strengths and fades end in the right color.
- motion is auto, hover or still. hover moves only under a mouse or trackpad pointer and is a still image on touch. Reduced motion, time, speed 0, paused and an app that is not in front all stop the frames completely.
- Set paused while the shader is off screen: from onViewableItemsChanged in a list, from a scroll offset, from useIsFocused for a screen under another one. Also give a moving shader that fills the screen a pause control, or use motion="still".
- params takes the numbers of the shader as an object. To change them on every frame without a render, pass a worklet that returns them, for example one that reads a shared value of a scroll position.
- A soft field shader, such as mesh, is drawn at about a third of a pixel for each point and enlarged, so a full screen costs about as much as a small picture. A detail shader is drawn at up to two pixels for each point and at most 900,000 pixels. canvasPlan returns the size for a box.
- Movement runs on the UI thread at about 30 frames a second and never renders React. When frames keep coming late the image is drawn smaller once, then held still.
- Install react-native-skia, react-native-reanimated and react-native-worklets. In an Expo web build, load CanvasKit with LoadSkiaWeb before the first shader is imported.

## Known limits and mistakes to avoid

- The shader cannot tell that it is scrolled out of view, covered by another screen or inside a hidden tab. It keeps drawing there until you set paused.
- interactive follows the finger only in shaders that read the pointer, and only when the Shader wraps content. With fill it takes no touches, so nothing follows. hover does nothing with fill either.
- Do not pass raw colors to palette or ground. Use theme colors, so the image follows the theme.
- With fill, the parent clips it: give the parent overflow hidden and its radius. A wrapping Shader clips the image to the radius in its own style.
- Every Shader holds one Skia canvas, and a second one for grain at the full density of the screen, which is memory even though it is drawn once. Pass grain={0} on large areas that do not need it, and do not put a moving shader in every row of a list.
- If a shader does not compile on a device, a plain gradient of the palette is shown and the error is logged once. With high contrast on in the theme nothing is drawn.
- The enlarged field is smoothed by the system and not dithered again as on the web, so with grain={0} very slow gradients can show faint bands on some screens.

Related package IDs: `native-shaders-core`, `native-card`, `native-core`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
