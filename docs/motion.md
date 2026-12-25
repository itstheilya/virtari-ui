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
| Button | | | scale 0.96, icon only 0.92, full width 0.985 |
| Chip, Toggle, Badge | chip from scale 0.6, `bud` | 120 ms | scale 0.95 |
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

## Dragging a selection

The indicator of Tabs, SegmentedControl and BottomNav can be held and dragged. It stretches with speed, gives 12 px past the ends, moves one item at most on a flick, and lands on the nearest enabled item. Escape cancels. Touch starts a drag only on the selected item, so scrolling keeps working. Clicks and arrow keys work as before. `TabsList draggableIndicator={false}` turns it off.

## Changing the theme

`react-theme-switch` brings a new theme in behind a moving edge. It is the one movement that covers the whole page, so it takes longer than the springs above: 550 ms for a circle, 700 to 1000 ms for the others. The page takes no part in it and stays usable: clicks pass through, and a second press turns the change around. `wave` and `drip` move a fixed outline with `translate` and move the page inside back by as much, so they run without the main thread. `water` and `droplet` bend the page along the edge with a displacement filter behind a layer that travels with it. Only Chromium can do that, so other browsers show `wave` and `ripple`. React Native has the same effects in `native-theme-transition`.

## Light bending at glass edges

`useLiquidGlass()` or `enableLiquidGlass(root)` from `@virtari-packages/surface-liquid-glass/effect` bends the page at the edges of glass surfaces while `data-surface-style="liquid-glass"` is on. It is optional and only runs in Chromium; other browsers keep the blur. It stays off for coarse pointers, reduced transparency, more contrast and forced colors. `data-vds-liquid` adds an element, `data-vds-liquid="off"` removes one. It costs frame time while scrolling, so measure on your slowest target device before you turn it on for a full page.

The press, travel and lens motion is adapted from Liquid Glass UI (MIT); see `THIRD_PARTY_NOTICES.md`.
