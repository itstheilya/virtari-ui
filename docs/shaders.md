# Shaders

`@virtari-packages/react-shaders` draws themed backgrounds and textures on the graphics chip. `@virtari-packages/native-shaders` draws the same ones in React Native with Skia. Both read their sources, palettes and limits from `shaders-core`.

## Look

Liquid, soft and rounded. Slow movement. No hard edges in fields, no straight diagonal bands, no circle in the middle of the page as decoration, and no visible pixels: grain is a separate layer at the density of the screen.

## Using the pack

### Install

In a project with `virtari.json`, the pack installs alone, without any other component:

```sh
virtari add shaders
```

It adds `components/shaders` (the `Shader` component and its two stylesheets) and `lib/shaders-core` (sources, palettes and limits). In package mode install `@virtari-packages/react-shaders` and import `@virtari-packages/react-shaders/styles` once. The only dependencies are React and the Virtari utilities; there is no WebGL library.

```tsx
import { Shader, mesh } from "@virtari-packages/react-shaders";
import "@virtari-packages/react-shaders/styles";

// Around content: the shader is the background of its children.
<Shader shader={mesh} strength="quiet" fade="bottom">
  <Heading level={1}>Plan the week in one calm place</Heading>
</Shader>

// Behind the content of a positioned parent. Put it first.
<Card>
  <Shader fill shader={mesh} palette="dusk" strength="quiet" motion="still" />
  <CardHeader>…</CardHeader>
</Card>
```

Import each shader by name. One that is not imported is not in the bundle.

| Prop | Values | Default |
| --- | --- | --- |
| `shader` | a shader from the pack | required |
| `palette` | `brand`, `spark`, `neutral`, `ink`, `pearl` (these turn with the brand hue; `spark` adds the accent as a highlight), `dusk`, `tide`, `ember`, `moss`, or one to four CSS colors from faint to strong | `brand` |
| `strength` | `quiet` (at most 0.28), `soft` (0.6), `vivid` (1), or a number from 0 to 1 | `soft` |
| `motion` | `auto`, `hover`, `still` | `auto` |
| `speed`, `scale`, `angle`, `seed` | pace, pattern size, turn in degrees, another arrangement | 1, 1, 0, 0 |
| `grain` | film grain from 0 to 1 | the shader's own |
| `params` | the shader's own numbers, at most four. A function is called on every drawn frame, without a render | the shader's defaults |
| `fade` | `none`, `top`, `bottom`, `start`, `end`, `edges`: the edge that melts into the surface | `none` |
| `interactive` | follow the pointer, in shaders that read it | `false` |
| `fill` | lie behind the other children of the parent instead of wrapping content | `false` |
| `time` | hold the animation at this second | not set |

The shader blends towards `--shader-ground`. That is the page canvas, or the surface with `fill`. Set `--shader-ground` in CSS when the shader sits on any other surface, or its faint end will not match what is behind it.

### Which shader for which place

| Shader | Kind | What it is | Made for |
| --- | --- | --- | --- |
| `mesh` | field | Broad folds of color that slide through each other | The default background of a page or section |
| `smoke` | field | Calm billowing volume, the quietest field | Behind text, a long page, a dialog |
| `silk` | field | Slow folded satin with light along the folds | A hero, a section band, behind a pricing card |
| `aurora` | field | Curtains of light that rise from the bottom edge | The top or the foot of a page; the upper part stays clear |
| `liquid` | field | Thick glossy liquid in large masses | A hero, an empty state, a large card |
| `gel` | field | A few translucent gel forms with inner light | A hero, an empty state, a large feature card |
| `film` | field | A thin iridescent film with fine soft contours | A feature card or a hero |
| `fluted` | detail | A gradient seen through vertical reeded glass | A hero band, a media placeholder, the back of a feature card |
| `dots` | detail | A grid of dots that swell in waves and rise under the pointer | A texture for a section, a card or an empty state |
| `contour` | detail | Thin topographic lines that flow slowly | Behind a heading, a map or data section, an empty state |
| `halo` | detail | Light around the inside edge of a rounded box | One highlighted card or a prompt field. Set `radius` to the radius of the box |
| `wake` | field | Liquid light around a divider | A divider that is dragged. Drive `x`, `y`, `pull` and `open` from its spring; at rest it does not move |

A `field` fills its box and is drawn small, then enlarged, so its cost does not grow with the pixel density of the screen. A `detail` is drawn at the density of the screen, up to 2, and leaves the surface visible between its marks.

### Where not to use one

- Not behind a table, a form, a chart or long text, and never on a control. A shader marks one chosen place: a hero, a header, an empty state, one card.
- Not in every card of a grid or every row of a list. Each instance has its own canvas and is drawn separately.
- Not more than one moving shader in view. Give the others `motion="still"` or `motion="hover"`.
- Not to carry meaning. The picture is hidden from assistive technology, and it is removed under `prefers-contrast: more` and forced colors, so nothing may depend on it: not a state, not the edge of a card, not the contrast of text.
- Not as the only highlight of a card. The border role (`--vds-color-border-primary-strong`) marks it; the shader adds to that.

### Strength and text contrast

Strength is how far the picture moves from the ground: 0 is the plain surface, 1 the full palette.

- `vivid` and `soft` are for places with no text on them. Put text there on a card of its own.
- `quiet` is for text. It is at most 0.28, and less for a palette that reaches far from the ground, so that `--vds-color-text` and `--vds-color-text-muted` both stay above 4.5:1 in every shader and named palette, on the page and on a card, in light and dark. The lowest measured are 8.2:1 and 4.5:1.
- Large headings need 3:1 and pass on `quiet` everywhere.

The numbers are the worst pixel on screen, grain included, over three moments of a 640 by 300 box. They change when a shader or palette changes, so measure again: `node packages/react-shaders/scripts/check.mjs --only=contrast` prints the table and, for every failing pair, the strength that passes. Your own `palette` colors and your own `--shader-ground` are not covered; check them the same way or by eye.

### Performance behavior

- All shaders on a page share one WebGL context, and each shader is compiled once, in the background where the browser can. The context is freed four seconds after the last shader leaves the page.
- One animation loop serves all of them and runs only while one needs a frame. It draws at most 30 frames per second.
- A shader is drawn only while it is within 64 pixels of the viewport.
- `motion="hover"` moves only under a mouse or pen, never on touch. With `fill`, the parent is the area that is hovered.
- `motion="still"`, a fixed `time`, `speed={0}` and reduced motion draw one frame, then nothing until a prop, the size or the theme changes.
- On a processor without a graphics chip (a software renderer) only stills are drawn.
- One shader fills at most 900,000 pixels per frame on touch devices and 2,600,000 elsewhere. A larger box is drawn at a lower density.
- When frames keep arriving late, the picture is first drawn at 0.6 of its size and then held still until the component mounts again.

### Fallbacks and limits

- Until the first frame, without WebGL and when a shader does not compile, a plain gradient of the palette's first three colors is shown at the same strength. It is set by the script, so server-rendered markup shows the plain surface until the page hydrates.
- Colors are read when the shader mounts, when `palette` changes, when `data-theme`, `data-brand` or `data-surface-style` changes on any ancestor, and when the color scheme of the system changes. A theme switched by a class, or a `--shader-ground` changed later, is not seen: give the shader a new `key`.
- A ground with a lightness under 0.55 counts as dark and takes the dark steps of the palette.
- A brand hue for which sRGB has little room, such as cyan or green, lowers the chroma of the brand palettes. Hue and lightness are kept.
- `interactive` does something only in shaders marked `pointer: true`. Today that is `dots`.
- `fill` needs a parent that can be positioned. The stylesheet makes it `position: relative` with no specificity, so a parent that sets another position itself must be its containing block.
- In a `Card`, put the `fill` shader first. The card keeps the top padding of the slot that follows; a shader placed last takes the bottom padding of the footer away.
- `fade` is a CSS mask on the picture only. Children are not faded.
- Right-to-left mirrors the picture, so `start` stays the start.

## Writing a shader

One file in `packages/shaders-core/src/shaders`, one named export, one line in `index.ts`. The source defines

```glsl
vec4 shade(vec2 uv, vec2 p, vec2 px, float t)
```

| Input | Meaning |
| --- | --- |
| `uv` | 0 to 1 from the top start corner. Mirrored in right-to-left. |
| `p` | Centered. The shorter side of the box is 1 long. Use it for images composed to the box. |
| `px` | Centered, in CSS pixels. Use it for patterns with a fixed size, such as dots. |
| `t` | Seconds. |
| `u_param` | The numbers in `params`, in that order, as `.x` `.y` `.z` `.w`. |
| `u_size`, `u_density` | Box in CSS pixels, and canvas pixels per CSS pixel. One canvas pixel is `1.0 / u_density` in `px`. |
| `u_ground`, `u_c1` to `u_c4` | OKLab colors. The ground is the surface behind. `u_c1` is closest to it, `u_c4` furthest. |
| `u_dark`, `u_seed` | 1 in dark themes. The arrangement. |

### Input

A shader that reacts lists what it needs in `input`. Only then do these uniforms exist. Both platforms run the same springs, from `input.ts`.

| `input` | Uniforms |
| --- | --- |
| `pointer` | `u_pointer` (place in `uv`, then presence 0 to 1), `vec2 u_velocity` (speed, -1 to 1 on each axis), `float u_hold` (0 to 1 while pressed; a spring, so it passes 1 and swings after release) |
| `trail` | `vec3 u_trail1` to `u_trail6`: points on a chain behind the finger, nearest first, each `uv` and presence |
| `taps` | `vec3 u_tap1` to `u_tap4`: the last presses, `uv` and seconds since. The age is negative when there is none, and a tap ends after 3 seconds, so fade it out before that |
| `scroll` | `vec2 u_scroll`: how far the box has passed through the screen, 0 to 1 (0.5 in the middle), and the scroll speed, -1 to 1 |

At rest all of them are calm: presence, speed, hold and scroll speed are 0. The image must look finished then, because that is also what reduced motion, a still and a server without a finger show. Turn a place in `uv` into `p` with `(place - 0.5) * u_size / min(u_size.x, u_size.y)`, which ignores `u_angle` and `u_scale`.

A shader for a control, such as a slider or a swiped row, takes the state of that control through `params`, driven by a function, because only the application knows it.

It returns OKLab color with alpha. `field` shaders return alpha 1. `detail` shaders return 0 where the surface should show.

Rules:

- WebGL 1 and SkSL both compile the source. No preprocessor, no `dFdx` or `fwidth`, no textures, no arrays indexed by a variable, loops only with constant bounds, floats written as `1.0`, no functions named like a built-in. Every helper you define starts with the name of the shader.
- Take colors only from the uniforms, usually through `ramp(x)`, and light them by changing the first channel (lightness). Never write a color.
- Soften an edge in `detail` over about one canvas pixel: `smoothstep(-w, w, d)` with `w = 1.0 / u_density / u_scale`.
- A field costs at most about 12 `noise` calls per pixel. Set `resolution` as low as the image allows: 0.3 for soft color, 1 to 1.5 for forms with an outline.
- Keep `t` moving slowly enough that nothing in the image crosses the box in under about ten seconds, and pick `still` where the frame looks best.

Look at it: `node packages/react-shaders/scripts/shoot.mjs <name>`, then with `--time=0,6,12,18`, `--width=390 --height=760` and `--strength=quiet`. A shader with `input` also with `--gesture=tap`, `drag` or `scroll`.

Check it: `pnpm --filter @virtari-packages/shaders-core test` reads every exported shader (name equal to its export, at most four params, defaults inside limits, the shared part of GLSL only). `node packages/react-shaders/scripts/check.mjs` compiles and animates each one in Chromium and measures text contrast on `quiet`; add `--unlisted` to include a file that `index.ts` does not export yet, and `--shader=<name>` for one. It needs Playwright with Chromium.
