# Shaders

`@virtari-packages/react-shaders` draws themed backgrounds and textures on the graphics chip. `@virtari-packages/native-shaders` draws the same ones in React Native with Skia. Both read their sources, palettes and limits from `shaders-core`.

## Look

Liquid, soft and rounded. Slow movement. No hard edges in fields, no straight diagonal bands, no circle in the middle of the page as decoration, and no visible pixels: grain is a separate layer at the density of the screen.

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
| `u_dark`, `u_seed`, `u_pointer` | 1 in dark themes. The arrangement. Pointer place in `uv`, then its strength from 0 to 1. |

It returns OKLab color with alpha. `field` shaders return alpha 1. `detail` shaders return 0 where the surface should show.

Rules:

- WebGL 1 and SkSL both compile the source. No preprocessor, no `dFdx` or `fwidth`, no textures, no arrays indexed by a variable, loops only with constant bounds, floats written as `1.0`, no functions named like a built-in. Every helper you define starts with the name of the shader.
- Take colors only from the uniforms, usually through `ramp(x)`, and light them by changing the first channel (lightness). Never write a color.
- Soften an edge in `detail` over about one canvas pixel: `smoothstep(-w, w, d)` with `w = 1.0 / u_density / u_scale`.
- A field costs at most about 12 `noise` calls per pixel. Set `resolution` as low as the image allows.
- Keep `t` moving slowly enough that nothing in the image crosses the box in under about ten seconds, and pick `still` where the frame looks best.

Look at it: `node packages/react-shaders/scripts/shoot.mjs <name>`, then with `--time=0,6,12,18`, `--width=390 --height=760` and `--strength=quiet`.
