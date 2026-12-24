---
name: virtari-foundation-native-layout
description: "Use when implementing or reviewing Virtari Layout, safe area and keyboard. Screens that neither overlap nor clip on any phone, with the keyboard open and text enlarged."
---

# Layout, safe area and keyboard

Screens that neither overlap nor clip on any phone, with the keyboard open and text enlarged.

- Structure a screen as SafeAreaView from react-native-safe-area-context, ScrollView, Main, Section, then Stack, Cluster, Row or Grid.
- Use FlatList for lists of unknown length. Layout components draw every child at once.
- Text in a row needs flexShrink: 1, or the row must wrap. Cluster wraps by default.
- Forms sit in a ScrollView with keyboardShouldPersistTaps="handled" and automaticallyAdjustKeyboardInsets, or in a KeyboardAvoidingView.
- Overlays stay inside the safe area and above the keyboard by themselves.
- A native modal route is a new window. Put a PortalHost inside it, or overlays open behind it.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Do not use position absolute, negative margins or fixed heights in application code. They cause overlap.
- Do not add the safe area twice: once in SafeAreaView and again in a navigator header or bottom bar.
- SafeAreaView from react-native ignores Android. Use the one from react-native-safe-area-context.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-layout`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
