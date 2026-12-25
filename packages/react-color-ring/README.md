# @virtari-packages/react-color-ring

Pick a hue by turning a liquid bead around a ring of color, by touch, mouse or keyboard.

```tsx
import { ColorRing, hueColor } from "@virtari-packages/react-color-ring";
import "@virtari-packages/react-color-ring/styles";

const [hue, setHue] = useState(292);

<ColorRing label="Brand hue" value={hue} onValueChange={setHue} />
<div style={{ background: hueColor(hue) }} />
```

- **Touch:** take the bead, tap a color to call it over, or throw it. A touch on the middle scrolls the page.
- **Marks:** `marks={[5, 128, 255]}` puts dots on the ring, and a bead let go near one rests on it.
- **Painting:** `onTurn` runs on every frame without a render, `onTurnEnd` once the bead rests, `onValueCommit` once on release.
- **Sizes:** `sm`, `md` (default), `lg` and `full`, never wider than the parent.
- **Forms and access:** a native range input inside holds the name, the value and the focus.

With reduced motion the bead moves at once and cannot be thrown.
