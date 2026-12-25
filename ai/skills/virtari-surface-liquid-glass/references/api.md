# @virtari-packages/surface-liquid-glass API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./dist/index.css",
  "./effect": {
    "import": {
      "types": "./dist/effect.d.ts",
      "default": "./dist/effect.js"
    },
    "require": {
      "types": "./dist/effect.d.cts",
      "default": "./dist/effect.cjs"
    }
  }
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `useLiquidGlass` (export) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GLASS_PARTS` (export) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassPart` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassLayerOptions` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassMaterial` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassOptics` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassLook` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassSurface` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassPlan` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `GlassPlanHost` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `LiquidGlassOptions` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `enableLiquidGlass` (export) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.

## Source type declarations

Source: `packages/surface-liquid-glass/src/adapt.ts`

```tsx
export type GlassLevels = { luma: number; contrast: number; bright: number; detail: number; lowR: number; lowG: number; lowB: number; highR: number; highG: number; highB: number }
```

Source: `packages/surface-liquid-glass/src/adapt.ts`

```tsx
export function printOf(picture: HTMLCanvasElement): number | null;
```

Source: `packages/surface-liquid-glass/src/adapt.ts`

```tsx
export function readLevels(picture: HTMLCanvasElement, box: { x: number; y: number; w: number; h: number }, scale: number, fill: string): GlassLevels | null;
```

Source: `packages/surface-liquid-glass/src/adapt.ts`

```tsx
export function createAdapting(clear: boolean, dark: boolean);
```

Source: `packages/surface-liquid-glass/src/adapt.ts`

```tsx
export function legible(face: Pick<GlassFace, 'dark' | 'lift' | 'gain' | 'curve' | 'saturation'>, levels: GlassLevels);
```

Source: `packages/surface-liquid-glass/src/adapt.ts`

```tsx
export function legibleCover(levels: GlassLevels, dark: boolean, tint?: readonly [number, number, number]);
```

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export type GlassPlan = (host: GlassPlanHost) => {
  /** The parts to draw now, of all parts there are. `on`: whether glass may be drawn at all. */
  choose: (parts: HTMLElement[], on: boolean) => HTMLElement[]
  /** A layer takes its marks along as it goes: the plan sets its own again. */
  mark: (parts: HTMLElement[]) => void
  /** Says more about the glass of one part. */
  options?: (el: HTMLElement) => GlassLayerOptions | undefined
  /** Whether a drawn part looks again at what moves behind it by itself. */
  looks?: (el: HTMLElement) => boolean
  /** The renderer has arrived. */
  ready?: () => void
  /** The theme or the direction has changed. */
  turned?: () => void
  stop: () => void
}
```

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export type GlassPlanHost = {
  scope: HTMLElement
  /** Matches a liquid glass root. */
  root: string
  part: (el: HTMLElement) => GlassPart | undefined
  /** Goes over the page again, at once or with the next frame. */
  sync: () => void
  soon: () => void
  /** The renderer, once it is there. */
  engine: () => typeof import('./follow-lens') | null
}
```

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export type LiquidGlassOptions = {
  /** From a mode that builds on this one. */
  plan?: GlassPlan
}
```

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export function enableLiquidGlass(root?: Document | HTMLElement | null, { plan: makePlan }: LiquidGlassOptions = {}): () => void;
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type Rgb = [number, number, number]
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type Rgba = [number, number, number, number]
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type GlassFace = {
  dark: boolean
  /** The frost is averaged as colour^gamma: over 1 it leans to the lighter detail, under 1 to the darker. */
  gamma: number
  /** The tone of what shows through, on its luma: lift + luma × (gain − curve × luma); then its saturation. */
  lift: number
  gain: number
  curve: number
  saturation: number
  /** How deep the rim bends, and by how much at the very edge (a share of the glass's shorter half). */
  bezel: number
  pull: number
  /** The line of light on the rim, the sheen inside it, the dark hairline outside it, and how much of that is left at the top and the bottom. */
  shine: number
  sheen: number
  hairline: number
  hairlineCap: number
  /** The light on the rim comes from the pointer's side while there is one, by this much (0–1); else from straight above. */
  follow?: number
  /**
   * The light on it is the kit's own, drawn by the same code as on `liquid`,
   * and none of the face's (`hybrid` on a dark page). The number is how much its own colour would cover
   * it there (GlassLens.refraction.frost): what the rim mirrors goes by that.
   */
  kitLight?: number
  /**
   * Under 1 the face is laid over the lens's own glass, by this much, on the body and not on a blob
   * melted into it (a control whose surface is coming out of it, GlassPopup). Left out, it is the whole glass.
   */
  share?: number
  /** With `share`: how far past the body it fades out over a blob melted into it, in CSS px (default 3). */
  spread?: number
  /** Its frost, a gaussian deviation in CSS px (default: `refraction.blur`). 0: what lies behind is sharp. */
  frost?: number
  /** How far the rim parts the colours of what it bends (a share of the bend at the very edge). Left out, not at all. */
  split?: number
  /** A dark layer over what shows through, under the light (0–1). */
  dim?: number
  /** Coloured glass: its colour, and how much of it (it keeps some of the light and dark behind it). */
  tint?: { color: Rgb; alpha: number }
  /** Corners that ease into the edges (a squircle, as Apple's are) in place of circular ones. */
  squircle?: boolean
  shadow: { y: number; sigma: number; alpha: number }
}
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type GlassLens = {
  /** Canvas position inside its positioned parent, and its size. */
  left: number
  top: number
  width: number
  height: number
  /**
   * Room in the canvas that is there for the glass alone, not for its shadow: this much at each
   * side and at the top (CSS px). The drop shadow fades out before the canvas's edge, so a canvas
   * that takes more room in one frame (a pull begins: the glass may stretch) would cast more of
   * it in that frame. With the room named, the shadow ends where it did without it.
   */
  room?: { x: number; top: number }
  /** CSS px per design unit (the shading is designed for a 120-unit-tall lens). */
  unit: number
  /** Body centre and half size. */
  cx: number
  cy: number
  hx: number
  hy: number
  radius: number
  /** The radius of each corner where they differ: top left, top right, bottom right, bottom left (CSS px). Omit it and all four are `radius`. */
  corners?: [number, number, number, number]
  /** Horizontal shift of the body (it pulls back while a droplet separates). */
  bodyX: number
  /** Separated droplet: centre x relative to the lens centre, radius, gooey bridge softness. */
  droplet?: { x: number; r: number; k: number }
  /**
   * More droplets, four at most, each melted into the shape before it (the body, then the
   * droplets listed earlier), so a row of them buds off as one chain (see BUD): centre relative
   * to the lens centre, radius and gooey bridge softness, in CSS px.
   */
  droplets?: { x: number; y: number; r: number; k: number }[]
  /**
   * A second rounded box melted into the body, in any direction: centre relative to the body's
   * centre, half size, corner radius and gooey bridge softness (all CSS px). Omit it and the
   * shape is exactly the body (and droplet) alone.
   */
  blob?: {
    x: number
    y: number
    hx: number
    hy: number
    r: number
    k: number
    /** Gathers the bridge around one point: the softness falls off from `x` (relative to the body's centre) over `w` px, so a thinning bridge narrows into a neck there. */
    neck?: { x: number; w: number }
    /** Fades the softness out towards the body's far edge: `amount` 0–1 (0 = none), recovering over `reach` × the body's height from that edge. */
    fade?: { amount: number; reach: number }
    /**
     * The blob's own glass, when it is not the body's: tint cover (0–1), frost in CSS px, the
     * bend's falloff and depth (as `tune.bendCurve` / `tune.bendDepth`) and a rim line
     * (opacity, width in CSS px). It casts no shadow then, and the two glasses melt at the neck.
     * `color` is its tint colour (left out: the body's `color`), `saturation` how vivid what
     * shows through it is (left out: the lens's own) and `borderShade` the line's grey, from
     * 0 black to 1 white (left out: white).
     */
    material?: { frost: number; blur: number; bendCurve: number; bendDepth: number; borderAlpha?: number; borderWidth?: number; color?: Rgb; saturation?: number; borderShade?: number }
  }
  /** Bevel width (design units). */
  bevel: number
  /**
   * Width of the band that bends the backdrop (design units), when it must not follow
   * the bevel: a lens with square corners keeps its bevel within the corner radius but
   * still bends as deep as a pill. Omit for the default, `bevel × 0.35`.
   */
  band?: number
  shadow: number
  shadowSoftness: number
  shadowOffset: number
  /** `true`: the drop shadow begins right at the glass's edge. Left out, it comes up a little way off the edge, as the kit's buttons cast it. */
  shadowFlush?: boolean
  /** The glass has a frosted face (see GlassFace): how it bends, is lit and casts a shadow is then that face's. With `refraction.tab`, the lens is lit to go with such a bar. */
  face?: GlassFace
  /**
   * Glass with a look of its own in the frame of a frosted Card: the light on its rim, the dark line
   * outside it and its corners (frameOf in glass-surface.tsx). On a blob with a glass of its own it
   * is the blob's; on the body it is `body` of it (0–1).
   */
  frame?: { shine: number; sheen: number; hairline: number; hairlineCap: number; body: number }
  /** 0 = flat liquid (no light or shadow), 1 = full glass lighting. */
  strength: number
  color: Rgb
  surface: Rgb
  /** How much the rim thins towards the surface colour (tinted glass). */
  edgeClear: number
  border?: Rgb
  /** Opacity of the border line (0–1, default 1). */
  borderAlpha?: number
  /** Width of the border line in CSS px (default 1). */
  borderWidth?: number
  /** An outline: a second flat line on the very edge of the glass, `width` CSS px wide. The border line, if any, then lies just inside it. */
  outline?: { color: Rgb; alpha: number; width: number }
  /** Textured lens: paints what lies beneath and bends it. */
  refraction?: {
    /**
     * Return `false` when both layers came out exactly as the last time, colours included: they
     * are not uploaded again, not even on a frame that re-read sizes and colours.
     * A painter that declares only `back` has no front layer (none is cleared or uploaded).
     */
    paint: (back: CanvasRenderingContext2D, front: CanvasRenderingContext2D) => void | boolean
    refract: number
    magnify: number
    dispersion: number
    blurCenter: number
    blurEdge: number
    /** 1 = frosted (flat `color`), 0 = perfectly clear. */
    frost: number
    /** Frosted blur of the backdrop: a gaussian deviation in CSS px, like CSS `blur()`. 0 or omitted = sharp. */
    blur?: number
    /** How much of the frost shows over the sharp bend (0–1, default 1). */
    blurMix?: number
    /**
     * Radial bend, as the old SVG card drew it: each point near the rim looks towards the
     * centre, by this fraction of the viewport (0.065 there), falling off as (1 − d/half)^bendCurve,
     * and the frost blurs the bent picture. `refract`, `magnify` and the bend band are then unused.
     */
    radial?: number
    /**
     * Bezel bend: a point a
     * share x of the bevel in from the edge shows what lies `bend × (1 − √((2 − x) x))` further
     * in. `depth`: the bevel's width, `bend`: the pull at the very edge (CSS px; negative pulls
     * outwards), `zoom` magnifies about the centre, `split`: how far the colours part, as a share
     * of the bend, `shine` (0–1): the white line on the rim. `refract`, `magnify`, `radial` and
     * the bend band are then unused.
     */
    bezel?: { depth: number; bend: number; zoom?: number; split?: number; shine?: number }
    /**
     * The lifted lens of a tab bar (GlassTabBar; tabLens in the shader): `back` is the page with
     * the bar on it, bent round the lens; `front` the labels alone, magnified by `zoom` and
     * curled in at the rim. `lift`: how far it is up (0–1), `size`: how much of its size it has,
     * `px`: CSS px to one px of the 78px tall lens it was measured on (default 1). The other
     * bends are then unused.
     */
    tab?: { lift: number; size: number; zoom: number; dark: boolean; px?: number }
    /**
     * For glass that travels over a changing page (a slide's thumb over its track): only the part
     * of the picture under its body, as far as its bend and blur reach, is uploaded. Glass whose
     * reading that does not bound (a bezel, a radial bend, a frost, a blob, droplets, melted
     * glass) uploads all of it.
     */
    part?: boolean
  }
  /**
   * What the rim mirrors while the glass is clear (see MIRROR). `paint` draws the page around it
   * into a context whose origin is the canvas's top-left (CSS px), `reach` px past the canvas on
   * every side, without the glass itself. `height`: the glass's height at rest, about as far as
   * the rim looks. Left out, the glass mirrors the surface colour alone. The picture is small and
   * taken rarely; `live` takes it again while the glass moves. The rim fades to a new one
   * (MIRROR.fade).
   */
  reflection?: { paint: (around: CanvasRenderingContext2D, reach: number) => void; height: number; live?: boolean }
  /** Fine-tuning of the look. Every field defaults to the kit's own value, noted in brackets. */
  tune?: {
    /** × rim light [1] and × its line's thickness [1]. */
    rim?: number
    rimWidth?: number
    /** × fresnel glow on the lit side [1], × inner shading [1], × top reflection [1], × warm caustic [1]. */
    fresnel?: number
    inner?: number
    reflection?: number
    caustic?: number
    /** × what the rim of clear glass mirrors of its surroundings [1] (see `reflection` above; 0 = nothing). */
    mirror?: number
    /** Falloff of the bend from the rim inwards, an exponent [1.6]; × how far in it reaches [1]. */
    bendCurve?: number
    bendDepth?: number
    /** Saturation of what shows through [1]; × the frost at the rim [1]. */
    saturation?: number
    frostEdge?: number
  }
  /** Rim light leans towards the cursor. */
  cursorLight: boolean
  /**
   * Light let into the glass at one point (a press): centre relative to the body's centre and
   * reach, in CSS px, and how strong (0 = none; see GLOW). It brightens all the glass near it alike, a melted blob
   * included, unless `blob` says how much of it the blob takes (0–1; 0 keeps the light to the body). `halo` lets it
   * spill past one edge, the body's or the blob's (0–1, how much): there
   * it brightens the page's colour the same way. Without it nothing shows outside the glass.
   */
  glow?: { x: number; y: number; r: number; amount: number; blob?: number; halo?: { around: 'body' | 'blob'; amount: number } }
  /** `false`: this glass does not take the light under the pointer (see LIGHT). Every other glass does, unless that light is turned off. */
  pointerLight?: boolean
  /**
   * Another view this glass continues (one shape drawn by two canvases, each on its side of a
   * seam): it takes that view's light of a press (LIGHT) as it is, where it is on screen, instead
   * of one of its own, so the light does not stop at the seam.
   */
  lightOf?: GlassView
  /** Lens centre on screen, for aiming the cursor light. */
  screenX: number
  screenY: number
  /**
   * How large one CSS px of the canvas is on screen: the host's own CSS `scale` and its
   * ancestors' (1 when omitted). Glass that melts into its neighbours (COHESION) is measured with it.
   */
  scale?: number
}
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type GlassView = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  dirty: boolean
  /**
   * Set it (and wake the engine) when what lies behind the glass may have changed and the glass
   * itself has not, as on scroll: the layers are painted again, sizes and colours are not re-read.
   */
  repaint?: boolean
  /**
   * What surrounds the glass has changed, and neither the glass nor what lies behind it has.
   * `'moving'` while it changes: the rim's picture (`reflection`) waits. `'changed'` (and wake
   * the engine) once it rests: that picture alone is taken again. The engine sets both for a box
   * that scrolls beside glass that mirrors (AROUND_REST); whoever changes the surroundings
   * another way sets `'changed'`.
   */
  around?: 'moving' | 'changed'
  visible: boolean
  /**
   * Glass that is drawn once and then left: it answers a press and its own changes, but not the
   * light of a pointer elsewhere, and while the page is hushed (see `hush`) it is not drawn at all.
   */
  rest?: boolean
  /** Advance springs; return true while anything still moves. */
  step: (dt: number, reducedMotion: boolean) => boolean
  /** The shape to draw, or null to clear. `refresh`: re-read sizes and colours. */
  lens: (refresh: boolean) => GlassLens | null
  /** The first frame reached the canvas. */
  drawn?: () => void
  /** The GPU context is gone: return to the plain CSS look. */
  lost: () => void
  /**
   * `true`: a pointer that holds this glass pulls it after itself (see PULL). Buttons ask for it;
   * no other glass is pulled. A view may change it at any time: set back to `false`, held glass is let go.
   */
  pull?: boolean
  /** Set by the engine: a pointer holds this glass and may be pulling it. The press lasts as long, outside the glass too. */
  held?: boolean
  /**
   * The CSS scale this view wants on its host (1 = none), when it swells its host itself. The
   * engine writes the host's `scale`: this, times the stretch of a pull. A view that sets it
   * never writes `host.style.scale` itself.
   */
  grow?: number
  /**
   * `true`: this glass is a button (see "The light of a press", above GLOW). A press on it lets
   * light in where it lands (GLOW), on top of the light every glass takes under a press (LIGHT).
   * Left out, the glass is a surface (a card, a menu, a lens) and takes LIGHT alone. The engine
   * hears the press and the keys itself: a view only says what it is.
   */
  button?: boolean
  /** A surface that takes a button's light under a press (GLOW), this much of it (0–1), and is no button otherwise: it does not melt into its neighbours (GlassTabBar's bar). */
  flash?: number
  /** With `button` or `flash`: the element a press must land in, when it is not the glass's host. */
  pressArea?: Element
  /**
   * `false`: this surface does not take the engine's light around a choice pressed in it (see the
   * rule above GLOW), because it brings that light itself (GlassPopup's lists do) or wants none.
   */
  choices?: boolean
  /**
   * Set by the engine: where a pull has this glass (px from its rest) and how it stretches its
   * host (1 = not at all), as written on the host this frame. A view reads it to undo the stretch
   * on its canvas and draw it in the glass instead (GlassLayer and GlassPopup do).
   */
  pulled?: { x: number; y: number; sx: number; sy: number }
  /**
   * Set by the engine: the hosts of the glass this one melts into (COHESION), or none. Melted,
   * they are one body with it, so a view leaves them out of its picture of what lies behind
   * (GlassLayer does). The list is replaced only when the glass it names changes.
   */
  near?: Element[]
  /**
   * Set by the engine before it asks for the layers: the textures it has are the right size and
   * hold all the glass reads. A painter that then returns `false` need not have painted anything.
   */
  textured?: boolean
}
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type GlassEngine = {
  add: (view: GlassView) => void
  remove: (view: GlassView) => void
  /** A lens with a `face` or `refraction.tab` is coming: gets its program ready ahead of the first frame that needs it. */
  prepare: () => void
  /**
   * Draws one pixel with every program that is in use, so that a driver that finishes a program at
   * its first draw does it now and not under the first touch. False while they still link: ask again.
   */
  rehearse: () => boolean
  /** The page scrolls, or a finger is on it: glass at `rest` that is not itself pressed waits until this is false again. */
  hush: (on: boolean) => void
  /** Schedule a frame (call after changing state the springs read). */
  wake: () => void
  /**
   * Hands the engine a motion that resizes or moves glass from outside (a spring on a host's
   * height). `step` runs at the start of every frame, before any glass is measured or drawn, with
   * the seconds since the last one, and says whether it still moves. A loop of its own would run
   * after the glass has drawn, one frame late. The function returned lets go of it.
   */
  drive: (step: (dt: number) => boolean) => () => void
  /**
   * Lights a glass at its centre with no press behind it (see the rule above GLOW): a button with
   * the light of a press, a surface with that of a choice. `on`: the element the light is
   * measured on when it is not the canvas's parent; `press: true` gives a surface the button's
   * light, spilling past its edge; `brief: true` times it by GLOW_BRIEF; `much`: how much of a
   * press it is (GLOW.select when left out).
   */
  light: (view: GlassView, how?: { on?: HTMLElement; press?: boolean; brief?: boolean; much?: number }) => void
  /**
   * Whether a light is still on this glass (a press's, or one `light` gave it). Glass that is only
   * drawn while it moves (a lens that has landed) stays until this is false: taken away sooner,
   * what is left of the light would go out in one frame.
   */
  lit: (view: GlassView) => boolean
  /** Any CSS colour (oklch, var(), color-mix…) → 0..1 RGBA. */
  resolveColor: (css: string) => Rgba
}
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type Spring = { x: number; v: number }
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function stepSpring(s: Spring, target: number, { omega, zeta }: { omega: number; zeta: number }, dt: number);
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function cohesionSoftness(height: number);
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export type GlassTempo = 'default' | 'quick'
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function setGlassTempo(tempo: GlassTempo);
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function onGlassTempo(listener: () => void);
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function rubberBand(offset: number, limit: number, resistance = 0.55);
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function surfaceColorOf(el: Element | null): string;
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function onGlassEngineLost(listener: (again: boolean) => void);
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function reviveGlassEngine();
```

Source: `packages/surface-liquid-glass/src/engine.ts`

```tsx
export function getGlassEngine(): GlassEngine | null;
```

Source: `packages/surface-liquid-glass/src/face.ts`

```tsx
export type GlassSurface = 'liquid' | 'frosted' | 'hybrid'
```

Source: `packages/surface-liquid-glass/src/face.ts`

```tsx
export type GlassLook = {
  /** Frosted glass, from 0 (more of what is behind shows through, sharper) to 1 (frostier, flatter). 0.5 is the material as it is. */
  amount?: number
  /** Coloured glass: any CSS colour. Its opacity is how strongly it colours. */
  color?: string
  /** It answers what is behind it (glass-adapt.ts), so what sits on it stays readable. */
  adaptive?: boolean
}
```

Source: `packages/surface-liquid-glass/src/face.ts`

```tsx
export function labelsOn(color: Rgb, alpha: number): 'light' | 'dark' | null;
```

Source: `packages/surface-liquid-glass/src/face.ts`

```tsx
export function frameOf(dark: boolean, body = 1): NonNullable<GlassLens['frame']>;
```

Source: `packages/surface-liquid-glass/src/face.ts`

```tsx
export function faceOf(surface: Exclude<GlassSurface, 'liquid'> | 'clear', width: number, height: number, dark: boolean, floating = false, amount = 0.5): GlassFace;
```

Source: `packages/surface-liquid-glass/src/follow-lens.ts`

```tsx
export type FollowLensKind = 'track' | 'bar' | 'switch' | 'slider'
```

Source: `packages/surface-liquid-glass/src/follow-lens.ts`

```tsx
export type FollowLens = {
  host: HTMLElement
  /** What the lens put into the host. Put back if the host's content is written anew. */
  nodes: HTMLElement[]
  /** Colours or the page behind may have changed. */
  refresh: () => void
  destroy: () => void
}
```

Source: `packages/surface-liquid-glass/src/follow-lens.ts`

```tsx
export function createFollowLens(host: HTMLElement, kind: FollowLensKind): FollowLens | null;
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export type GlassMaterial = 'clear' | 'tinted'
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export type GlassDroplet = 'none' | 'apart' | 'merged'
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export type GlassOptics = {
  /** Tint colour, any CSS colour. Default: white on a light page, black on a dark one. */
  tintColor?: string
  /** A line just inside the rim: its colour, opacity (0–1, default 0: none) and width in px (default 1). */
  borderColor?: string
  borderAlpha?: number
  borderWidth?: number
  /** An outline on the very edge of clear glass, outside that line: its colour (default black), opacity (0–1, default 0: none) and width in px (default 1). */
  outlineColor?: string
  outlineAlpha?: number
  outlineWidth?: number
  /** With `blur`: how much of the frost shows over the sharp bend (0–1, default 1). */
  frostMix?: number
  /** With `blur`: × the frost at the rim, where the glass bends (default 1). */
  frostEdge?: number
  /** Saturation of what shows through the glass (default 1; 1.5 = more vivid, 0 = grey). */
  saturation?: number
  /** Without frost: blur of the clear glass in its middle and at its rim, in mip levels (default 0.35 and 2.2). */
  clearBlur?: number
  clearBlurEdge?: number
  /** The bend at the rim, × the kit's own (default 1). */
  refraction?: number
  /**
   * How the rim bends. `edge` (default): along the rim, as deep as the bevel. `radial`: towards
   * the centre, by 6.5% of the viewport × `refraction`, over half the glass (`bendCurve`: how
   * fast, `bendDepth`: how far). `bezel`: straight in from the rim.
   * `bendDepth` is then the bevel's width as a share of half the
   * shorter side (1 is a dome; default 0.3 of the shorter side, 36px at most), `refraction` the
   * bend as a share of that width (default 2; below 0 it bends the other way), `dispersion` the
   * split of the colours (default 0.6) and `zoom` how much the middle magnifies; `bendCurve` and
   * `magnify` are unused.
   */
  bendMode?: 'edge' | 'radial' | 'bezel'
  /** × how far in from the rim the bend reaches (default 1). */
  bendDepth?: number
  /** How sharply the bend falls off from the rim inwards, an exponent (default 1.6; higher = tighter to the rim). */
  bendCurve?: number
  /** Colour split at the rim (default 0.12). */
  dispersion?: number
  /** Magnification of the middle (default 0). */
  magnify?: number
  /** With `bendMode: 'bezel'`: how many times larger the glass shows what is behind it, about its centre (default 1). */
  zoom?: number
  /** The frame of a frosted Card on this glass: the light on its rim, the dark line outside it, and corners that ease into the edges (default false). */
  frame?: boolean
  /** With `bendMode: 'bezel'`: the light on the rim, 0–1 (default 0): a white line 1.2px wide, lit from the upper left and, as its echo, the lower right. */
  rimShine?: number
  /** Light on the glass, all of it (default 1). */
  light?: number
  /** × the rim light (default 1) and × its line's thickness (default 1). */
  rim?: number
  rimWidth?: number
  /** × the width of the bevel that shades the rim (default 1). */
  bevel?: number
  /** × the fresnel glow, inner shading, top reflection and warm caustic (each default 1). */
  fresnel?: number
  inner?: number
  reflection?: number
  caustic?: number
  /** Clear glass: × what the rim mirrors of the page around it, where a colourful neighbour lights the rim that faces it (default 1, 0 = nothing). Tinted glass mirrors nothing. */
  mirror?: number
  /** `false`: a press lights nothing in this glass, where another glass over it takes that light (GlassTabBar's lens). Default true. */
  pointerLight?: boolean
  /** The rim light leans towards the cursor (default true). */
  cursorLight?: boolean
  /** The drop shadow: × its strength, softness and offset (each default 1). */
  shadow?: number
  shadowSoftness?: number
  shadowOffset?: number
  /** `true`: the drop shadow begins right at the glass's edge, as a card's does. By default it comes up a little way off the edge. */
  shadowFlush?: boolean
  /** Dark glass (on a dark page): its own tint cover (in place of `tint`), tint colour (in place of black; `tintColor` still wins) and rim line. Unset values follow the rest. */
  dark?: { tint?: number; tintColor?: string; borderColor?: string; borderAlpha?: number; outlineColor?: string; outlineAlpha?: number }
}
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export type GlassLayerTuning = {
  surface?: GlassSurface | 'clear'
  look?: GlassLook
  darkSurface?: GlassSurface
  floating?: boolean
  droplet?: GlassDroplet
  tint?: number
  blur?: number
  /** Clear glass over text: the tint and blur it settles into, so its own label stays readable. */
  overText?: { tint: number; blur: number }
  pulseHold?: number
  restHeight?: number
  optics?: GlassOptics
}
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export type GlassLayerOptions = GlassLayerTuning & {
  material?: GlassMaterial
  backdrop?: string
  live?: boolean
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  except?: string
  trigger?: string
  /** Swell under the pointer and grow when pressed: a button. `false`: a surface that holds still. */
  swell?: boolean
  flash?: number
  /** A held pointer pulls it a little way, stretched like gel. */
  pull?: boolean
  /**
   * The host cuts off what reaches past it (`overflow: hidden`) only to round its corners: it may
   * stop, so the glass keeps its rim and its shadow. A host that scrolls its own content is never opened.
   */
  open?: boolean
  /** Drawn this far before it comes into view (an IntersectionObserver margin), so that a scroll meets it ready. */
  ahead?: string
}
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export type GlassLayer = {
  host: HTMLElement
  canvas: HTMLCanvasElement
  update: (tuning: GlassLayerTuning) => void
  /** The glass answers once, as if hovered and pressed for a moment. */
  pulse: () => void
  refresh: () => void
  destroy: () => void
}
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export function whenSettled(hold: (timer: number) => void, take: () => void);
```

Source: `packages/surface-liquid-glass/src/layer.ts`

```tsx
export function createGlassLayer(host: HTMLElement, options: GlassLayerOptions = {}): GlassLayer | null;
```

Source: `packages/surface-liquid-glass/src/page-picture.ts`

```tsx
export type DomSnapshotOptions = {
  /**
   * The viewport point that lands on the context's origin, in CSS px.
   * Pass a `getBoundingClientRect()` result; only `left` and `top` are read.
   */
  origin: { left: number; top: number }
  /** Visit only elements whose box intersects this viewport rectangle. */
  region?: { left: number; top: number; right: number; bottom: number }
  /**
   * Fixed and sticky elements are painted only where they reach this viewport rectangle (default:
   * wherever they reach the region). For a picture taken wider than what is read from it now: what
   * is pinned to the viewport is no part of the page around, and would be left behind by a scroll.
   */
  pinnedIn?: { left: number; top: number; right: number; bottom: number }
  /**
   * The picture is of what lies behind this element: a fixed or sticky one painted over it (a bar
   * the page scrolls under) is left out.
   */
  behind?: Element
  /** Return true to leave an element and everything inside it out. */
  skip?: (element: Element) => boolean
  /** Called when an image or an SVG that was not ready has loaded: draw again. */
  onStale?: () => void
  /** Any string that changes when icon colours may have changed, such as the theme name. */
  cacheKey?: string
  /**
   * Filled in by the walk, for a caller that wants to know whether its picture survives a scroll:
   * `pinned` gets every fixed or sticky element met, `touched` says one of them reaches the region,
   * `loose` what of the painted may move by itself (an animation, an inline transform), and `fixed` that a background stays with the viewport.
   * `text` says that a line of text was painted inside `within` (a viewport rectangle).
   */
  found?: { pinned: Element[]; touched: boolean; loose: Element[]; fixed?: boolean; text?: boolean; within?: { left: number; top: number; right: number; bottom: number } }
}
```

Source: `packages/surface-liquid-glass/src/page-picture.ts`

```tsx
export function textBehind(host: Element);
```

Source: `packages/surface-liquid-glass/src/page-picture.ts`

```tsx
export function drawDom(ctx: CanvasRenderingContext2D, root: Element, options: DomSnapshotOptions);
```

Source: `packages/surface-liquid-glass/src/page-picture.ts`

```tsx
export function drawAround(
  ctx: CanvasRenderingContext2D,
  root: Element,
  box: { left: number; top: number; width: number; height: number },
  reach: number,
  options: Pick<DomSnapshotOptions, 'skip' | 'onStale'>,
);
```

Source: `packages/surface-liquid-glass/src/parts.ts`

```tsx
export type GlassPart = {
  /** Matched inside a liquid glass root. */
  selector: string
  /** Read once when the glass is made. Null: this one keeps its CSS look. */
  options: (el: HTMLElement) => GlassLayerOptions | null
}
```

Source: `packages/surface-liquid-glass/src/react.ts`

```tsx
export function useLiquidGlass({ plan }: LiquidGlassOptions = {});
```

## Source files

- `packages/surface-liquid-glass/src/adapt.ts`
- `packages/surface-liquid-glass/src/effect.ts`
- `packages/surface-liquid-glass/src/engine.ts`
- `packages/surface-liquid-glass/src/face.ts`
- `packages/surface-liquid-glass/src/follow-lens.ts`
- `packages/surface-liquid-glass/src/index.css`
- `packages/surface-liquid-glass/src/layer.ts`
- `packages/surface-liquid-glass/src/page-picture.ts`
- `packages/surface-liquid-glass/src/parts.ts`
- `packages/surface-liquid-glass/src/react.ts`
- `packages/surface-liquid-glass/package.json`
