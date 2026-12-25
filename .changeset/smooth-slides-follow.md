---
"@virtari-packages/react-carousel": minor
---

Add four Carousel effects that follow the finger: `effect="depth"`, `"reveal"`, `"stack"` and `"focus"`. They settle on the same spring as the row, work in RTL and vertically, need no extra CSS, and change at once when animation is off. Their amounts are tokens: `--carousel-depth-scale`, `--carousel-depth-opacity`, `--carousel-reveal-shift`, `--carousel-stack-peek`, `--carousel-stack-scale`, `--carousel-focus-scale` and `--carousel-focus-opacity`.

Parts of a slide marked `data-carousel-enter="1"` to `"3"` trail their slide and arrive one after the other (`--carousel-enter-shift`). The default arrows lean the way they point, a dot gives when pressed, and an arrow key at either end makes the row give a little and come back. A vertical carousel now takes a vertical touch instead of scrolling the page.
