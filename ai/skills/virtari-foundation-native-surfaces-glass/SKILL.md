---
name: virtari-foundation-native-surfaces-glass
description: "Use when implementing or reviewing Virtari Surfaces, glass and elevation. The five surface modes, the Surface component, glass on each platform, shadows and layers."
---

# Surfaces, glass and elevation

The five surface modes, the Surface component, glass on each platform, shadows and layers.

- Set surfaceStyle once, to a mode object: tonal (default, built in) separates by lightness, bordered by line, elevated by shadow, glass by blur, and liquid-glass by blur with a bright rim, thinner on the bars, menus and sheets that float.
- Draw a panel with Surface role="surface", a bar with role="navigation" and a floating layer with role="overlay". It resolves fill, border, inner light and shadow for the mode.
- Every mode but tonal is its own install: npx virtari add surface-<mode>, or the native-surface-<mode> package. Each exports one object: bordered, elevated, glass, liquidGlass. The liquid glass package also exports crystalGlass, a mode of its own ("crystal-glass") that is lighter on a phone. Pass it: <VirtariProvider surfaceStyle={crystalGlass}>. A glass mode brings its own material.
- liquidGlass makes every piece live. crystalGlass is made to scroll: moving selections, bars and overlays are live, and controls, fields and cards are real glass that holds still while things move (Android 13 and later) or a tint with a shine and a lit rim. glass blurs under the tint on iOS and the web, and is a nearly opaque tint on Android.
- Reduce Transparency, Increase Contrast and high contrast text turn glass solid with a border. That happens by itself.
- Surface role="navigation" that touches the screen edge takes flat, which drops its shadow.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Do not put a long list of cards on glass or liquidGlass without measuring it on a slow device: every card is live. crystalGlass is made for it. Never stack liquid on liquid.
- Only primary text keeps its contrast on floating liquid glass. Surface turns muted text primary there; make hierarchy with size and weight.
- A glass bar over a plain canvas looks flat. Let content scroll behind it.
- Do not import expo-blur or expo-glass-effect in application code.
- zIndex orders siblings only. To float above the page, use an overlay component or Portal.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-surfaces-glass`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
