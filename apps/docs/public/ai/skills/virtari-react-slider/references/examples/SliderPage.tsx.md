# Original documentation page

Source ID: `apps/docs/src/pages/SliderPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { CodeBlock as VirtariCodeBlock } from "@virtari-packages/react-code";
import { Slider } from "@virtari-packages/react-slider";
import { Section, Row } from "../components";

export function SliderPage() {
  return (
    <>
      <Section title="Basic" description="A slider with a default value.">
        <div style={{ maxInlineSize: "20rem" }}>
          <Slider aria-label="Volume" defaultValue={[50]} max={100} step={1} />
        </div>
      </Section>

      <Section title="Range" description="A range slider with two thumbs.">
        <div style={{ maxInlineSize: "20rem" }}>
          <Slider aria-label="Price" defaultValue={[25, 75]} max={100} step={1} />
        </div>
      </Section>

      <Section title="Disabled" description="A disabled slider.">
        <div style={{ maxInlineSize: "20rem" }}>
          <Slider aria-label="Brightness" defaultValue={[40]} max={100} step={1} disabled />
        </div>
      </Section>

      <Section title="Usage">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { Slider } from "@virtari-packages/react-slider";

// Basic
<Slider aria-label="Volume" defaultValue={[50]} max={100} step={1} />

// Range: aria-label names the group; thumbLabels can replace "Minimum" / "Maximum"
<Slider aria-label="Price" defaultValue={[25, 75]} max={100} step={1} />

// Controlled
<Slider aria-label="Volume" value={value} onValueChange={setValue} />`} />
      </Section>
    </>
  );
}

```
