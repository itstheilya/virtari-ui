# @virtari-packages/react-wave

One wave of color that crosses the page or a box when something changes. The new content comes in behind it, and it bends what it passes.

```tsx
import { ThemeSwitch } from "@virtari-packages/react-theme-switch";
import { playWave, themeWave } from "@virtari-packages/react-wave";

// The theme. Make the effect once, outside the component.
const effect = themeWave();
<ThemeSwitch effect={effect} checked={dark} onCheckedChange={setDark} />

// A box that changes.
playWave({ target: card.current, origin: event.currentTarget, update: () => setPaid(true) });

// A confirmation. Nothing changes, the wave says that it worked.
playWave({ origin: event.currentTarget });
```

- **`from`:** `origin` (default) leaves the pressed control and takes the shape of the box on its way. `top`, `bottom`, `start` and `end` are a broad band from that side.
- **`palette`:** a palette of the shaders, or one to four CSS colors. The default is `brand`. Give `{ dark, light }` when the update changes the theme.
- **`update`:** changes the content synchronously. React state set in it is rendered at once.

It never blocks a press. The page bends in Chromium with a mouse; touch devices and other browsers get the same wave without the bend. With reduced motion, `data-vds-no-micro` on the root element, more contrast or no WebGL, the update runs in one step.

Keep it for a rare moment, and say the result in words as well.

Licence notices are in `THIRD_PARTY_NOTICES.md`.
