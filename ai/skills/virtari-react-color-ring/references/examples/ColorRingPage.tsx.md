# Original documentation page

Source ID: `apps/docs/src/pages/ColorRingPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { CodeBlock as VirtariCodeBlock, InlineCode } from "@virtari-packages/react-code";
import { ColorRing, hueColor } from "@virtari-packages/react-color-ring";
import "@virtari-packages/react-color-ring/styles";
import { Center, Cluster, Stack } from "@virtari-packages/react-layout";
import { Text } from "@virtari-packages/react-text";
import { Section, Row } from "../components";

const BRANDS = [["Rose", 5], ["Clay", 45], ["Lime", 128], ["Teal", 185], ["Blue", 255], ["Violet", 292]] as const;
const HUES = BRANDS.map(([, hue]) => hue);

export function ColorRingPage() {
  const [hue, setHue] = useState(292);
  const [brand, setBrand] = useState(185);

  return (
    <>
      <Section title="Basic" description="Drag the ring, throw it, or tap a color. Arrow keys move one degree, with Shift ten.">
        <Center intrinsic>
          <ColorRing size="lg" label="Brand hue" defaultValue={255} />
        </Center>
      </Section>

      <Section title="Color value" description="hueColor turns the hue into a hex color. Every one has the same lightness and carries white text.">
        <Cluster gap="lg" align="center">
          <ColorRing label="Accent" value={hue} onValueChange={setHue} />
          <Stack gap="sm">
            <Text size="2" tone="muted">Selected color</Text>
            <InlineCode>{hueColor(hue)}</InlineCode>
          </Stack>
        </Cluster>
      </Section>

      <Section title="Marks" description="Dots mark the hues worth stopping at. Let go near one and the bead rests on it. A new value turns the ring the short way round.">
        <Cluster gap="lg" align="center">
          <ColorRing label="Brand" marks={HUES} value={brand} onValueChange={setBrand} />
          <Cluster gap="sm">
            {BRANDS.map(([name, at]) => (
              <Button key={at} size="sm" variant="outline" color="contrast" aria-pressed={brand === at} onClick={() => setBrand(at)}>{name}</Button>
            ))}
          </Cluster>
        </Cluster>
      </Section>

      <Section title="Sizes" description="sm, md and lg. full fills its parent. None grows wider than its parent.">
        <Row>
          <ColorRing size="sm" aria-label="Small" defaultValue={25} />
          <ColorRing size="md" aria-label="Medium" defaultValue={145} />
          <ColorRing size="lg" aria-label="Large" defaultValue={265} />
        </Row>
      </Section>

      <Section title="Your own middle" description="Children take the place of the degree. A function gets the hue as it turns.">
        <Row>
          <ColorRing label="Tag color" defaultValue={330}>
            {(shown) => <Badge style={{ fontFamily: "var(--vds-font-mono)" }}>{hueColor(shown)}</Badge>}
          </ColorRing>
        </Row>
      </Section>

      <Section title="Disabled">
        <Row>
          <ColorRing size="sm" label="Locked" defaultValue={200} disabled />
        </Row>
      </Section>

      <Section title="Usage">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { ColorRing, hueColor } from "@virtari-packages/react-color-ring";
import "@virtari-packages/react-color-ring/styles";

const [hue, setHue] = useState(292);

<ColorRing label="Brand hue" value={hue} onValueChange={setHue} />
<div style={{ background: hueColor(hue) }} />

// Save once, after release
<ColorRing label="Brand hue" defaultValue={292} onValueCommit={save} />

// Hues to stop at
<ColorRing label="Brand hue" marks={[5, 45, 128, 185, 255, 292]} />

// Paint on every frame without a render
<ColorRing
  label="Brand hue"
  onTurn={(hue) => element.style.setProperty("--hue", String(hue))}
/>`} />
      </Section>
    </>
  );
}

```
