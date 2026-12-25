# @virtari-packages/react-theme-switch

Eight animated light and dark switches, and page transitions that bring the new theme in behind a wave.

```tsx
import { ThemeSwitch, useTheme } from "@virtari-packages/react-theme-switch";
import "@virtari-packages/react-theme-switch/styles";

const { dark, setPreference } = useTheme();

<ThemeSwitch look="sky" effect="wave" checked={dark} onCheckedChange={(next) => setPreference(next ? "dark" : "light")} />
```

- **Looks:** `sky`, `pill`, `dial` (tracks), `morph` (default), `eclipse`, `horizon`, `bulb`, `coin` (icon buttons).
- **Effects:** `ripple` (default) and `circle` grow from the switch. `wave`, `drip` and `blinds` start at one side, set with `transition={{ from: "top" }}`. `water` (from one side) and `droplet` (from the switch) bend the page along the edge like light through water; they need a Chromium browser and are `wave` and `ripple` elsewhere. `fade` blends and `none` changes in one step.
- **The switch first:** it turns at once and the page follows `THEME_LEAD` (240 ms) later, with every effect.
- **Any control:** set its own state, then `startThemeTransition(update, { effect, lead: THEME_LEAD })`.
- **Effects from elsewhere:** `effect` also takes a player, such as `themeWave()` of `@virtari-packages/react-wave`.
- **No flash on load:** put `themeScript()` inline in the document's head.

The theme changes in one step with reduced motion, with `data-vds-no-micro` on the root element, and in browsers without view transitions.
