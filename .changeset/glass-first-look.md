---
"@virtari-packages/surface-liquid-glass": patch
"@virtari-packages/react-shaders": patch
---

Glass over a shader has the right colors from its first frame. It used to take its picture of the page while the shader was still fading in, so it opened dark, and over a still shader it stayed too dark. The plain gradient that stands in for a shader while it loads is in that picture now as well.

Glass looks again when the page behind it is given other content: a new route, a list, a skeleton that leaves. It kept the old content in it until it was scrolled or hovered. The glass of an input also stays on the input when a page comes in through a filter.
