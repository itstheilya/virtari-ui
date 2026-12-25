# Motion

Virtari moves on springs and short curves. Values live in `packages/tokens/src/motion.css` and `transition.css`; the same springs exist in script in `@virtari-packages/utils` for motion that follows a pointer. This page says which one to use and why.

## Springs

Use each spring with its own duration token: `transition: scale var(--vds-spring-press-duration) var(--vds-spring-press)`. "Arrives" is the time to 90% of the way, which is what people perceive as the speed. The tail after it only softens the stop.

| Token | Use for | Arrives | Full time | Stiffness / damping (mass 1) |
| --- | --- | --- | --- | --- |
| `--vds-spring-quick` | press down, highlight between rows, closing height | 93 ms | 190 ms | 1764 / 84 |
| `--vds-spring-press` | release of a press, a toast arriving, a check mark | 101 ms | 340 ms | 625 / 33 |
| `--vds-spring-swell` | growth on hover | 112 ms | 470 ms | 400 / 22 |
| `--vds-spring-slide` | menus, popovers, switch knob, selection indicators, accordion | 134 ms | 330 ms | 529 / 37.7 |
| `--vds-spring-gel` | a pulled control swinging back | 147 ms | 600 ms | 246.7 / 18.2 |
| `--vds-spring-bud` | a small part arriving: chip, tag, clear button | 147 ms | 400 ms | 324 / 25.2 |
| `--vds-spring-settle` | lists making room, disclosure | 150 ms | 350 ms | 441 / 35.3 |
| `--vds-spring-glide` | dialogs, drawers, sidebars, carousel, progress | 231 ms | 430 ms | 256 / 30.7 |

Color, opacity and blur use `--vds-duration-fast` to `--vds-duration-normal` with `--vds-ease-swift`. They never use a spring.

## Rules and reasons

- **Answer within 100 ms.** Below that, an action feels caused by the finger. So a press goes down on `quick`, and nothing waits for a delay before it reacts.
- **What follows a finger moves 1:1.** A spring between a finger and an object feels like lag. The spring starts at release and takes over the speed of the hand.
- **The more often an action happens, the shorter it is.** Hover, press and tabs stay near 100 ms to arrive; a dialog can take 230 ms.
- **Exits are shorter than entrances and never bounce.** Attention has already moved on. Tooltip 100 ms, menu 120 ms, dialog 140 ms.
- **Large surfaces do not overshoot.** A bounce that is playful on a chip is unsettling on a dialog.
- **Move `translate`, `scale` and `opacity`.** Other properties cause layout. Exceptions inside Virtari packages: disclosure height, Sidebar width, Header height, Command results height.
- **Reduced motion removes movement, not feedback.** Duration tokens become 0. Every `@keyframes`, raw delay and scripted animation needs its own handling.
- **Anything that moves by itself for over 5 seconds has a pause control** (WCAG 2.2.2). Carousel autoplay and the ScrollArea marquee bring one.
- **Do not add motion to a Virtari component.** Hover, press, enter and exit are built in.
- **Never animate a focus ring**, and never remount an input to animate it.

## Component values

| Component | Enter or change | Exit | Press |
| --- | --- | --- | --- |
| Button | label and icon changes come in out of a blur; see Buttons | | scale 0.96, icon only 0.92, full width 0.985 |
| ButtonGroup, attached | | | the group as one body, scale 0.98 |
| Chip, Toggle, CopyButton, Badge | chip from scale 0.6, `bud`; a toggle turned on swells once | 120 ms | scale 0.95, copy button 0.94 |
| Card, interactive | | | scale 0.985 |
| Tabs, SegmentedControl, BottomNav | indicator on `slide`, slower over long distances | | indicator lifts and can be dragged |
| Menu, Select, Combobox | from the trigger, `slide`, rows 12 ms apart | 120 ms | |
| Popover | scale 0.88, `slide` | 120 ms | |
| Dialog, AlertDialog | scale 0.94, `glide` | 140 ms | |
| Drawer | full travel, `glide` | 300 ms | follows the hand |
| Tooltip | scale 0.8, `quick` | 100 ms | |
| Toast | scale 0.8 and 32 px, `press` | 130 ms | swipe |
| Switch, Slider | knob on `slide`, thumb glides on `settle` | | knob or thumb grows |
| Accordion, Collapsible, TreeView | height on `slide` or `settle` | 190 ms, `quick` | |

## Buttons

Button, ButtonGroup, Toggle, CopyButton and an interactive Chip move as one family. `useLiquidPress(ref, { body: true })` from `@virtari-packages/utils` drives them; every number is in `LIQUID_MOTION` and `LIQUID_SWAP` there. The motion is played as one Web Animation per change, so the swing back stays smooth while a click handler is busy.

| Moment | What happens | Values |
| --- | --- | --- |
| Point (mouse or pen only) | The body grows by 3.5% of its height on every side (1 to 2 px). Width and height each have a spring, so they settle out of phase like a drop. The content takes a quarter of it. A soft light eases in and follows the pointer. A trailing icon leans 2 px the way the text runs. | width 18 / 0.5, height 13 / 0.45 (frequency / damping ratio); light 200 ms in, 300 ms out; lean on `swell` |
| Press | Starts in the same frame. The swell lets go and the body goes down to `--button-press-scale`. The press light blooms from the point that was touched, holds, then spreads and fades. The icon leans 3 px. | down `quick` (93 ms to arrive); light in 60 ms, bloom 180 ms, out 320 to 450 ms |
| Release | The body comes back on `press` with a small overshoot, then the swell returns on its own two springs. | `press` |
| Touch | The press shows 40 ms after the finger lands, or at once when the finger lifts sooner. A finger that moves 8 px first, or a scroll the browser takes over, never shows a press. A press stays visible for at least 130 ms. No swell, no pull. | 40 ms, 8 px, 130 ms |
| Pull (mouse or pen, held and dragged) | The body follows through a rubber band: controls up to 72 px follow from the press point, larger ones once the pointer is past their edge. It stretches along the pull and thins across it, at most 20% for small and 12% for larger controls; the content takes a quarter. Let go, it swings back like gel. | reach 4 px + 15% of size (small), 3 px + 4% up to 10 px (larger); band 0.55; follow 0.18 s + 0.5 ms per px, no bounce; back 12.6 / 0.58 |
| Keyboard | Space and Enter press and light from the middle, with the same minimum time. | |
| Label or icon change | Text comes in letter by letter out of a 5 px blur, 300 ms each, 14 ms apart, all within about 520 ms. Scripts whose letters join or stack (Arabic, Persian, Hebrew, Indic, Thai) come in word by word. Screen readers get the text as one piece. An icon comes in as one piece. The body flows from the old width to the new one. | `LiquidSwap`, `useLiquidEnter`; width on 22 / 0.78 |
| `loading` | The label leaves into a blur while the spinner buds in; the width does not change. | 100 ms out, spinner on `bud`, 200 ms back |
| `status="success"` | The body swells once to 1.8 times the hover swell for 220 ms, and a check draws itself in the leading icon slot. | check 420 ms after 120 ms |
| Toggle turned on, chosen button in an attached group | The toggle swells once; the chosen button's content springs in from 0.86. | `bud` |
| Attached ButtonGroup | The group swells, presses and is pulled as one body; the members stay still and only show their own light. | press 0.98 |

`--button-press-scale` and `--button-hover-scale` still set the amounts: `--button-hover-scale: 1` turns the swell off. Give any icon in a button `data-lean` (`end`, `start`, `up`, `down`) to make it lean, or `data-lean="off"` on a trailing icon to keep it still.

With reduced motion or `data-motion="none"` on an ancestor nothing moves and nothing waits: the press and hover lights and the colours still answer, text and icons are replaced at once, the check appears drawn. Where the liquid glass engine has taken a part (`data-vds-glass-ready`), it owns `scale`, `translate` and the press light, and this motion steps aside; label changes, loading and the icon lean still play.

The `effect` options ride on the same springs: `raised` and `candy` go down on `quick` and come up on `press`; `glow` and `outline-glow` ease in over 300 ms; the `shine` sheen crosses once in 720 ms. `animation="pulse"` and `"bounce"` play three times and stop, so nothing moves for longer than about five seconds; `shake` and `jiggle` play once and die out.

## Dragging a selection

The indicator of Tabs, SegmentedControl and BottomNav can be held and dragged. It stretches with speed, gives 12 px past the ends, moves one item at most on a flick, and lands on the nearest enabled item. Escape cancels. Touch starts a drag only on the selected item, so scrolling keeps working. Clicks and arrow keys work as before. `TabsList draggableIndicator={false}` turns it off.

## Turning animation off

`data-motion="none"` turns animation off in every surface style, liquid glass included. Put it on `<html>` for the whole page, overlays in a portal included, or on any element for what is inside it. `data-motion="full"` on an element inside turns it on again there. Without the attribute nothing changes.

```html
<html data-motion="none">
  <body>
    <main>No animation here.</main>
    <section data-motion="full">This part still moves.</section>
  </body>
</html>
```

- **The system setting wins.** With `prefers-reduced-motion: reduce`, motion stays off and `"full"` cannot turn it on.
- **States change at once.** Colour, press light and focus still answer. Panels open and close in one step, and a closing part still unmounts.
- **Work in progress still shows.** Spinner, unknown Progress, Skeleton and a loading Toast stand still and change opacity slowly.
- **Nothing runs by itself.** Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop. The marquee becomes a plain scroller.

In script, ask before you animate. `prefersReducedMotion(el)` is true when the system setting or the nearest `data-motion` around `el` says so; without `el` it reads `<html>`. `useReducedMotion(ref)` is the same as state and follows changes. `setMotion("none" | "full" | null, el?)` writes the attribute.

```tsx
import { prefersReducedMotion, setMotion, useReducedMotion } from "@virtari-packages/utils";

if (!prefersReducedMotion(node)) node.animate(keyframes, 200);
const still = useReducedMotion(ref);
setMotion("none"); // the whole page
```

Virtari does not store the choice. To keep it, save it yourself and put this line in `<head>` before the styles, so the first paint is already right. It also works with server rendering:

```html
<script>try{var m=localStorage.getItem("motion");if(m)document.documentElement.setAttribute("data-motion",m)}catch(e){}</script>
```

```ts
setMotion(off ? "none" : null);
off ? localStorage.setItem("motion", "none") : localStorage.removeItem("motion");
```

How it works, for your own CSS: under `"none"` the duration tokens (`--vds-duration-*`, `--vds-spring-*-duration`, `--vds-press-light-*`) are 0 from the children down, and one rule sets every transition and animation, yours too, to 0 s and one run. So use the tokens, and give anything that must keep moving its own rule with `!important` in the `tokens` layer, as `motion.css` does for the spinner. Two limits: `"full"` restores the Virtari defaults of these tokens, not values you changed on `:root`; and a `"none"` inside a `"full"` inside a `"none"` only gets the tokens.

## Changing the theme

`react-theme-switch` brings a new theme in behind a moving edge. The switch turns first and the page follows 240 ms later (`THEME_LEAD`), so the person sees that the press was taken. It is the one movement that covers the whole page, so it takes longer than the springs above: 550 ms for a circle, 700 to 1000 ms for the others. The page takes no part in it and stays usable: clicks pass through, and a second press turns the change around. `wave` and `drip` move a fixed outline with `translate` and move the page inside back by as much, so they run without the main thread. `water` and `droplet` bend the page along the edge with a displacement filter behind a layer that travels with it. Only Chromium can do that, so other browsers show `wave` and `ripple`. React Native has the same effects in `native-theme-transition`.

## A wave

`react-wave` and `native-wave` send one wave of color across the page or a box. A band takes 2.7 s and a front from one place up to 4 s, but the content has changed long before: the front is fast at first and only the glow is slow to leave. The page takes presses all the time. The old content is held and cut along the front, with a soft edge, and the shaders `surge` and `burst` draw the color on it. The front of `burst` starts round at the press, takes the shape and corners of the box on its way and lands on its outline. In Chromium with a mouse a displacement filter also bends the content under the front, and the page leans towards the switch for a moment before a band leaves. React Native bends its picture of the old content on the graphics chip. [Design rules](./design-rules.md#a-wave) says where a wave belongs.

## Liquid glass

`useLiquidGlass()` or `enableLiquidGlass(root)` from `@virtari-packages/surface-liquid-glass/effect` draws real glass on Virtari's parts while `data-surface-style="liquid-glass"` is on: the page bends at the rim, a press lets light in, close buttons melt together, and the selection of Tabs, SegmentedControl and BottomNav and the knobs of Switch and Slider become a clear lens while they are held or travel. It uses WebGL2 and works on touch devices and in every current browser. Without the call, or without WebGL2, the stylesheet's frosted look stays, and so it does with reduced transparency, more contrast and forced colors. `data-vds-liquid="off"` leaves a part out, and `data-vds-liquid="on"` makes a panel of your own the same glass as a card. Crystal glass is a mode of its own for long pages on a phone, with its own package: `useCrystalGlass()` or `enableCrystalGlass(root)` from `@virtari-packages/surface-crystal-glass/effect`. Liquid glass never becomes crystal by itself. In crystal glass the travelling lenses are live, what scrolls with the page is drawn once while the page rests, and bars and menus keep the stylesheet's glass. The track of a switch, slider or progress bar is a plain color in every surface style; only the knob is ever glass.

On drawn glass the renderer moves the button itself, so the button's own swell, press and pull step aside. Do not animate `scale` or `translate` on a part that carries `data-vds-glass-ready`.

Third-party notices for the motion and the glass are in `THIRD_PARTY_NOTICES.md`.
