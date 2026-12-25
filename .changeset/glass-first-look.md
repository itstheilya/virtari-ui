---
"@virtari-packages/surface-liquid-glass": patch
"@virtari-packages/react-shaders": patch
---

Glass over a shader has the right colors from its first frame. It used to take its picture of the page while the shader was still fading in, so it opened dark, and over a still shader it stayed too dark. The plain gradient that stands in for a shader while it loads is in that picture now as well.
