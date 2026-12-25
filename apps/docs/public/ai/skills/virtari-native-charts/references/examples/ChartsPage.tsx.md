# Original documentation page

Source ID: `native/apps/example/src/pages/ChartsPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { SkiaReady } from "../SkiaReady";

const load = () => import("../ChartDemos");

export const ChartsPage = () => <SkiaReady load={load} />;

```
