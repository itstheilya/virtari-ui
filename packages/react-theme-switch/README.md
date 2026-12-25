# @virtari-packages/react-theme-switch

Nine animated light and dark switches, and page transitions that bring the new theme in behind a wave.

```tsx
import { ThemeSwitch, useTheme } from "@virtari-packages/react-theme-switch";
import "@virtari-packages/react-theme-switch/styles";

const { dark, setPreference } = useTheme();

<ThemeSwitch look="sky" effect="wave" checked={dark} onCheckedChange={(next) => setPreference(next ? "dark" : "light")} />
```

- **Looks:** `sky`, `pill`, `dial`, `liquid` (tracks), `morph` (default), `eclipse`, `horizon`, `bulb`, `coin` (icon buttons).
- **Words:** the `liquid` look says which theme is on, and its thumb turns to glass while it is touched, clicked or dragged. A drag turns the switch when it is let go. Translate it with `words={{ light: "روشن", dark: "تاریک" }}`.
- **Sizes:** `xs`, `sm`, `md` (default), `lg` and `xl` are 28, 32, 36, 40 and 44 px high, the same heights as a Button of that size.
- **Effects:** `ripple` (default) and `circle` grow from the switch. `wave`, `drip` and `blinds` start at one side, set with `transition={{ from: "top" }}`. `water` (from one side) and `droplet` (from the switch) bend the page along the edge like light through water; they need a Chromium browser and are `wave` and `ripple` elsewhere. `fade` blends and `none` changes in one step.
- **The switch first:** it turns at once and the page follows `THEME_LEAD` (240 ms) later, with every effect.
- **Any control:** set its own state, then `startThemeTransition(update, { effect, lead: THEME_LEAD })`.
- **Effects from elsewhere:** `effect` also takes a player, such as `themeWave()` of `@virtari-packages/react-wave`.
- **No flash on load:** put `themeScript()` inline in the document's head.

The theme changes in one step with reduced motion, with `data-vds-no-micro` on the root element, and in browsers without view transitions.
