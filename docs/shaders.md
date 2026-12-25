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

It adds `components/shaders` (the `Shader` component and its two stylesheets), `lib/shaders-core` (palettes, input and limits) and one shader, `mesh`. Add the others you draw one by one, or by use. Each brings the component along.

```sh
virtari add shader-ripple shader-swipe
virtari add shaders-touch        # ripple, trail, stir, relief, cloth, filings
virtari add shaders-scroll       # portal, strata, current, melt
virtari add shaders-controls     # wake, pull, swipe, level, edge, reveal, voice
virtari add shaders-waves        # surge, burst; `virtari add wave` brings them too
virtari add shaders-backgrounds  # the other 18
virtari add shaders-all
```

An installed shader is one file of 1 to 5 KB, imported from that file:

```tsx
import { Shader } from "./virtari/components/shaders";
import { ripple } from "./virtari/lib/shaders-core/shaders/ripple";
```

`shaders-all` also adds `lib/shaders-core/shaders/index.ts`, which exports every one.

React Native has the same items, in its own registry. In package mode install `@virtari-packages/react-shaders` and import `@virtari-packages/react-shaders/styles` once. The only dependencies are React and the Virtari utilities; there is no WebGL library.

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
| `params` | the shader's own numbers, at most four. A function is called on every frame while on screen, without a render, and the picture follows it, also when `motion` is `still` and under reduced motion | the shader's defaults |
| `fade` | `none`, `top`, `bottom`, `start`, `end`, `edges`: the edge that melts into the surface | `none` |
| `interactive` | answer the finger, the mouse and scrolling, in shaders that list them in `input` | `true` |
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
| `chrome` | field | Polished liquid metal that reflects a soft studio | A hero or one feature card |
| `caustics` | field | The net of light on the floor of clear water | A hero, a media area, an empty state |
| `foam` | field | Soft bubbles packed together | A large feature card, an empty state |
| `pins` | field | Rounded pillars that rise in a slow wave | A hero or a feature card that invites touch |
| `nebula` | field | A deep cloud of light with fine points; mist in light themes | A hero, a sign-in page |
| `filaments` | detail | A glowing web of fluid threads | A section about connections, data or AI |
| `dust` | detail | Motes out of focus at several depths | Behind a heading, over an image area |

#### Touch and drag

These answer by themselves. `chrome`, `caustics`, `foam`, `pins` and `dots` also move under the pointer, on the same water as `ripple`: thicker for metal, lighter for the pool.

| Shader | Kind | What a finger does | Made for |
| --- | --- | --- | --- |
| `ripple` | field | It is water: a press sends out rings, a drag pushes a bow wave, waves cross each other and come back from the edge | A hero, a card or a stage that is touched |
| `stir` | field | It is ink on water: a drag takes it along and leaves whirls behind, which die down before the pattern finds its way back | A hero, a cover, a playful empty state |
| `relief` | field | The finger is the lamp over an embossed surface | A hero, a feature card, a cover |
| `cloth` | field | Satin dents, and is pulled along | A large card, a sheet or a drawer that is pulled |
| `trail` | detail | Glossy liquid follows the finger. Empty at rest | A layer over a card, a canvas or a media area |
| `filings` | detail | Rounded needles turn towards the finger | A texture for a section, a drop area |

#### Scroll

| Shader | Kind | What scrolling does | Made for |
| --- | --- | --- | --- |
| `portal` | field | Moves you through rounded frames of light in depth | A launch, a section about space or immersion |
| `strata` | field | Parts soft layers of dunes, and raises the light | A hero, the foot of a long page |
| `current` | detail | Pulls curled strands straight with its speed | A section that is scrolled past |
| `melt` | detail | Lets thick liquid drip from the top edge | Between two sections. At `strength="vivid"` its top row is the third palette color; give the section above the same one |

#### Controls

These show the state of a control and read no input of their own. Give the state through `params` as a function, from the gesture or its spring. The control keeps its own label, keyboard and button.

| Shader | Kind | Shows | Drive |
| --- | --- | --- | --- |
| `wake` | field | Liquid light around a dragged divider | `x`, `y`, `pull`, `open` |
| `pull` | detail | The drop of pull to refresh, which becomes the loader | `pull` 0 to 1.2, near 1 while loading; `busy` 0 to 1 |
| `swipe` | detail | The liquid front behind a swiped row | `reach` -1 to 1, `y`, `speed`, `commit` |
| `level` | detail | Liquid in a bar or, with `upright: 1`, a tank | `value` 0 to 1, `slosh` -1 to 1 |
| `edge` | detail | The bulge at the end of a list, or where a sheet opens | `side` (0 top, 1 bottom, 2 start, 3 end), `pull`, `at`, `thickness` |
| `reveal` | detail | A front that covers the box, to open a page | `progress` 0 to 1, `x`, `y`, `softness`. It settles to `--shader-ground`, so set that to the new page's surface |
| `voice` | detail | A thread of light that speaks | `level` loudness, `pitch`, `listen` |

```tsx
<Shader fill shader={swipe} strength="vivid" motion="still" params={() => ({ reach: drag.x / width, y: drag.y, speed: drag.speed })} />
```

#### Waves

These pass once, when something changes. They are not backgrounds: `playWave` and `themeWave` of `react-wave`, and `useWave` and `useThemeWave` of `native-wave`, send them, change the content behind them and bend what they pass.

| Shader | Kind | What it is | Drive |
| --- | --- | --- | --- |
| `surge` | field | A broad bowed band of color that crosses from one side. Transparent around it | `progress` 0 to 1, `side` (0 top, 1 bottom, 2 start, 3 end), `at` along that side, `light`. `surgeFront(progress)` tells where the content changes |
| `burst` | field | A front of light that leaves one place, takes the shape of the box and lands on its outline | `progress` 0 to 1, `x`, `y`, `corner` of the box. `burstFront(…)` tells where the content changes |

A `field` fills its box and is drawn small, then enlarged, so its cost does not grow with the pixel density of the screen. A `detail` is drawn at the density of the screen, up to 2, and leaves the surface visible between its marks.

### Where not to use one

- Not behind a table, a form, a chart or long text, and never on a control, except one from the Controls table that shows its state. A shader marks one chosen place: a hero, a header, an empty state, one card.
- Not in every card of a grid or every row of a list. Each instance has its own canvas and is drawn separately.
- Not more than one moving shader in view. Give the others `motion="still"` or `motion="hover"`.
- Not to carry meaning. The picture is hidden from assistive technology, and it is removed under `prefers-contrast: more` and forced colors, so nothing may depend on it: not a state, not the edge of a card, not the contrast of text.
- Not as the only highlight of a card. The border role (`--vds-color-border-primary-strong`) marks it; the shader adds to that.

### Strength and text contrast

Strength is how far the picture moves from the ground: 0 is the plain surface, 1 the full palette.

- `vivid` and `soft` are for places with no text on them. Put text there on a card of its own.
- `quiet` is for text. It is at most 0.28, and less for a palette that reaches far from the ground, so that `--vds-color-text` and `--vds-color-text-muted` both stay above 4.5:1 in every shader and named palette, on the page and on a card, in light and dark. The lowest measured are 7.8:1 and 4.5:1.
- Large headings need 3:1 and pass on `quiet` everywhere.

The numbers are the worst pixel on screen, grain included, over three moments of a 640 by 300 box. They change when a shader or palette changes, so measure again: `node packages/react-shaders/scripts/check.mjs --only=contrast` prints the table and, for every failing pair, the strength that passes. Your own `palette` colors and your own `--shader-ground` are not covered; check them the same way or by eye.

### Performance behavior

- All shaders on a page share one WebGL context, and each shader is compiled once, in the background where the browser can. The context is freed four seconds after the last shader leaves the page.
- One animation loop serves all of them and runs only while one needs a frame. It draws at most 30 frames per second, and 60 while a shader answers a finger, a scroll or a control. When the springs rest, the drawing stops.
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
- `interactive` does something only in shaders with `input`. Reduced motion and a software renderer turn it off.
- A browser takes a finger over as soon as it scrolls, and the shader then lets go. Set `touch-action: pan-y` on the touched box (the parent with `fill`) so that sideways drags stay with the shader, and `none` only where the page needs no scrolling.
- Never hide a gesture behind a shader. A swipe, a pull or a reveal also needs a button that does the same.
- `fill` needs a parent that can be positioned. The stylesheet makes it `position: relative` with no specificity, so a parent that sets another position itself must be its containing block.
- In a `Card`, put the `fill` shader first. The card keeps the top padding of the slot that follows; a shader placed last takes the bottom padding of the footer away.
- `fade` is a CSS mask on the picture only. Children are not faded.
- Right-to-left mirrors the picture, so `start` stays the start.

## Writing a shader

One file in `packages/shaders-core/src/shaders`, one named export, one line in `index.ts`, and one group in `scripts/lib/shader-items.mjs`, from which the registry makes its install item. The source defines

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

The place and the presence are springs with weight, so a picture lags a little behind a fast finger and swings when it stops.

At rest all of them are calm: presence, speed, hold and scroll speed are 0. The image must look finished then, because that is also what reduced motion, a still and a server without a finger show. Turn a place in `uv` into `p` with `(place - 0.5) * u_size / min(u_size.x, u_size.y)`, which ignores `u_angle` and `u_scale`.

### Matter

A spring can follow a finger. It can not carry a wave onwards after the finger has gone. For that a shader sets `sim` to `water({ … })` from `matter/water.ts` or `fluid({ … })` from `matter/fluid.ts`, which moves a small grid by the laws of the matter while something moves:

| Matter | What it is | `vec3 sim(vec2 uv)`, in CSS pixels |
| --- | --- | --- |
| `water` | A surface under gravity and surface tension. The finger is a body that takes up room in it, and waves come back from the edge | The height, then the slope across and down |
| `fluid` | A liquid that can not be compressed. The finger takes it along and whirls keep turning | How far away what is here came from, across and down, then the speed |

An app that installs a shader without matter gets none of this code. The numbers (`reach`, `depth`, `speed`, `tension`, `fade`, `thick`, `level`) are described in `matter/grid.ts`. `wind`, also from `matter/water.ts`, is shader source for waves under a light wind: put it before `shade`. Water takes its light from the slope: a surface that is lit, bent and focused by the same slope looks like one thing. A fluid shader draws its own pattern at `uv - sim(uv).xy / u_size`, so nothing is blurred.

- The grid runs on the processor and is read as a texture of half floats. A browser that can not read one shows the same picture without the matter, moved by the springs.
- A step takes about 0.4 ms in a desktop browser. React Native does not compile this code, so it has a grid of its own (`cells.native`), and makes it coarser by itself when the first steps take more than 4 ms.
- It stops with the picture. Waves too low to be seen are damped faster, so water rests three to six seconds after the finger has gone and ink about fifteen.

A shader for a control, such as a slider or a swiped row, takes the state of that control through `params`, driven by a function, because only the application knows it.

It returns OKLab color with alpha. `field` shaders return alpha 1, except `surge`, which leaves the page visible around its band. `detail` shaders return 0 where the surface should show.

Rules:

- WebGL 1 and SkSL both compile the source. No preprocessor, no `dFdx` or `fwidth`, no textures, no arrays indexed by a variable, loops only with constant bounds, floats written as `1.0`, no functions named like a built-in. Every helper you define starts with the name of the shader.
- Take colors only from the uniforms, usually through `ramp(x)`, and light them by changing the first channel (lightness). Never write a color.
- Soften an edge in `detail` over about one canvas pixel: `smoothstep(-w, w, d)` with `w = 1.0 / u_density / u_scale`.
- A field costs at most about 12 `noise` calls per pixel. Set `resolution` as low as the image allows: 0.3 for soft color, 1 to 1.5 for forms with an outline.
- Keep `t` moving slowly enough that nothing in the image crosses the box in under about ten seconds, and pick `still` where the frame looks best.

Look at it: `node packages/react-shaders/scripts/shoot.mjs <name>`, then with `--time=0,6,12,18`, `--width=390 --height=760` and `--strength=quiet`. A shader with `input` also with `--gesture=tap`, `drag` or `scroll`.

Check it: `pnpm --filter @virtari-packages/shaders-core test` reads every exported shader (name equal to its export, at most four params, defaults inside limits, the shared part of GLSL only). `node packages/react-shaders/scripts/check.mjs` compiles and animates each one in Chromium and measures text contrast on `quiet`; add `--unlisted` to include a file that `index.ts` does not export yet, and `--shader=<name>` for one. It needs Playwright with Chromium.
