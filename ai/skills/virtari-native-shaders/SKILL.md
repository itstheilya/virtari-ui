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
- Import each shader by name from the package, such as mesh. Only the ones you import are bundled and compiled. In a source-owned app, virtari add shaders installs the component with mesh only; add each other shader with virtari add shader-<name>, or a group with shaders-touch, shaders-scroll, shaders-controls, shaders-waves or shaders-backgrounds, and import it from lib/shaders-core/shaders/<name>.
- palette takes a name from SHADER_PALETTES, which follows the theme in light, dark and OLED and turns to the hues of the primary and accent colors, or one to four theme colors from faint to strong, such as [theme.color.primaryBg, theme.color.primarySolid].
- strength is quiet, soft or vivid, or a number from 0 to 1. Keep quiet under body text. fade melts one edge, or all four with edges, into the surface behind.
- The ground is the canvas, or the panel color with fill. On any other surface pass ground with that surface's theme color, so weak strengths and fades end in the right color.
- motion is auto, hover or still. hover moves only under a mouse or trackpad pointer and is a still image on touch. Reduced motion, time, speed 0, paused and an app that is not in front all stop the frames completely.
- A moving shader looks where it is in the window about four times a second, on the UI thread with Reanimated's measure(), and stops drawing while it is outside. A list of them needs no paused. Set paused where it is inside the window but covered: on a screen under another one, from useIsFocused. Also give a moving shader that fills the screen a pause control, or use motion="still".
- A shader reacts to what it lists in its input: pointer, trail and taps are the finger or a mouse, scroll is its way through the window. interactive is on by default for those and does nothing for the others. A wrapping Shader reads the touches that pass through it. It never claims one, so buttons inside work and a ScrollView around it keeps scrolling; when the scroll view takes the touch over, the shader treats it as a lifted finger. While it reacts it draws at 60 frames a second, and the frames stop when its springs have come to rest.
- With fill the shader takes no touches. Make a source with const touch = useShaderTouch(), pass <Shader fill touch={touch} /> and spread {...touch.handlers} on the parent, such as the Card. The handlers only listen.
- The same source takes a gesture of the application. Call touch.press(x, y), touch.move(x, y) and touch.release() from the worklets of a Gesture Handler pan, with event.absoluteX and event.absoluteY: const { press, move, release } = touch; usePanGesture({ onBegin: (e) => { "worklet"; press(e.absoluteX, e.absoluteY); }, onUpdate: (e) => { "worklet"; move(e.absoluteX, e.absoluteY); }, onFinalize: () => { "worklet"; release(); } }). Places are in the window; the shader finds its own box.
- A shader that lists scroll finds its place in the window by itself, with no prop. If it lags or jumps while a list is dragged on a device, pass scroll with the shared value of the vertical scroll offset, from useScrollOffset or a scroll handler. Then the offset moves the image on every frame and the place is measured only while the offset rests.
- params takes the numbers of the shader as an object. To drive them without a render, pass a worklet that returns them from shared values: params={() => { "worklet"; return { x: x.value, pull: pull.value }; }}. It runs again on the UI thread whenever one of those shared values changes, also with motion="still", paused and reduced motion, and on every frame while the image moves. Make it once, with useCallback, in a component that renders often.
- For touch and drag use ripple, trail, stir, relief, cloth or filings. For scrolling use portal, strata, current or melt. For the state of a control use wake (dragged divider), pull (pull to refresh), swipe (row action), level (slider, progress, quota), edge (end of a list, opening sheet), reveal (opening a screen) or voice (listening). ripple, caustics, chrome, foam, pins and dots move on real water and stir on a real liquid, worked out on the UI thread on a grid that gets coarser by itself on a slow phone. Put one of these on a screen, not several. docs/shaders.md lists every shader with its place and its numbers.
- A control shader, such as wake for a draggable divider, shows the state of a control and has no input of its own. Keep the state in shared values, set them from the gesture of the control (the place from event.x, the pull from event.velocityX, a grip that springs to 1 in onActivate and to 0 in onFinalize) and read them in the params worklet. The Shaders example page has this divider.
- A soft field shader, such as mesh, is drawn at about a third of a pixel for each point and enlarged, so a full screen costs about as much as a small picture. A detail shader is drawn at up to two pixels for each point and at most 900,000 pixels. canvasPlan returns the size for a box.
- Movement runs on the UI thread at about 30 frames a second, 60 while it follows a finger or a scroll, and never renders React. The springs are the ones of the web pack, from input.ts in native-shaders-core. When frames keep coming late the image is drawn smaller once, then held still.
- Install react-native-skia, react-native-reanimated and react-native-worklets. In an Expo web build, load CanvasKit with LoadSkiaWeb before the first shader is imported.

## Known limits and mistakes to avoid

- surge and burst are one passing wave, not backgrounds. Use native-wave, which draws them with ShaderLayer and changes the content behind them.
- The shader cannot tell that it is covered by another screen or inside a hidden tab that stays laid out in the window. It keeps drawing there until you set paused.
- Where the box is comes from measure() on the UI thread. A sleeping shader notices that it came into the window, or that the page began to scroll, up to a quarter of a second late. On a device the measured place may be old while a scroll view is being dragged; following a scroll was checked in a browser only, not on a phone. Pass scroll when the image must follow the list exactly.
- A fill shader gets no touches without touch, and hover does nothing with fill. A wrapping Shader with a touch source stops reading its own touches.
- A params worklet must read its shared values itself. A value that is read only inside another function it calls is not noticed while the image is still. Without the "worklet" directive the function fails on a device.
- Reduced motion turns every input off: the image is the one at rest, and no handlers are attached. A params worklet still runs, because it shows the state of a control.
- In a browser a finger that starts to drag is taken over by the page at once unless the element sets touch-action, so a wrapping Shader follows a mouse and a press there, and a finger only until it moves. On a phone the touch is followed until a scroll view takes it.
- Do not pass raw colors to palette or ground. Use theme colors, so the image follows the theme.
- With fill, the parent clips it: give the parent overflow hidden and its radius. A wrapping Shader clips the image to the radius in its own style.
- Every Shader holds one Skia canvas, and a second one for grain at the full density of the screen, which is memory even though it is drawn once. Pass grain={0} on large areas that do not need it, and do not put a moving shader in every row of a list.
- If a shader does not compile on a device, a plain gradient of the palette is shown and the error is logged once. With high contrast on in the theme nothing is drawn.
- The enlarged field is smoothed by the system and not dithered again as on the web, so with grain={0} very slow gradients can show faint bands on some screens.

Related package IDs: `native-shaders-core`, `native-card`, `native-core`, `native-wave`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
