---
"@virtari-packages/react-text": patch
"@virtari-packages/react-chip": patch
"@virtari-packages/react-bottom-nav": patch
"@virtari-packages/react-yoopta-editor": patch
---

Colored Text and Heading tones, outline Chip labels and the active BottomNav item use the intent text color instead of its fill color, which brings them to at least 4.5:1 in light, dark and OLED (warning text in light was 2.6:1). Inline code in the Yoopta editor keeps the theme background in dark themes.
