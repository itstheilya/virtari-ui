---
name: virtari-native-carousel
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-carousel in a React Native or Expo app. Slides that follow the finger and land on a spring, with dots, buttons, looping and autoplay that can be paused."
---

# @virtari-packages/native-carousel

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-carousel`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-carousel`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-carousel`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Put one element per slide inside Carousel. CarouselSlide fills its place and wraps plain words. All slides are as tall as the tallest.
- Dots are on by default. They are one control: tap one, slide a finger along them, or swipe up and down with a screen reader. Turn them off only when navigation is on. Over ten pages a number is drawn.
- slidesPerView={1.2} with spaceBetween lets the next slide peek in. centeredSlides keeps the active one in the middle.
- minSlideWidth makes it responsive to its own width: as many slides as fit at that width are shown, never fewer than slidesPerView, and a peeking part such as the .2 of 1.2 is kept. One card on a phone becomes three on a tablet without reading the window.
- After a rotation, a split or any other change of width the same slide is put back in place, without an animation.
- onSlideChange gives the index. The ref has slideTo, slideNext, slidePrev, play, pause and activeIndex.
- autoplay always draws a pause button. It stops when somebody swipes or presses, waits while a finger is down, and does not start with reduced motion or a screen reader.
- effect is slide, fade or coverflow. orientation vertical needs a height on the carousel.
- Pass prevLabel, nextLabel, pauseLabel, playLabel and slideLabel in the app's language, and accessibilityLabel to say what the slides are.

## Known limits and mistakes to avoid

- Every slide is mounted. Use a horizontal FlatList for dozens of heavy slides.
- Swiper's options and events do not exist here: no thumbs, grid, zoom, free mode, scrollbar or virtual slides.
- Do not nest a horizontal scroller or a horizontal slider in a slide. Both want the same finger movement.
- A vertical carousel inside a vertically scrolling screen competes with the page. Prefer horizontal there.
- loop needs more slides than are visible at once, otherwise it is ignored.

Related package IDs: `native-scroll-area`, `native-button`, `native-card`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
