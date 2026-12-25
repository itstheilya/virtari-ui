# Original documentation page

Source ID: `apps/docs/src/pages/WavePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useContext, useRef, useState } from "react";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CodeBlock } from "@virtari-packages/react-code";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Text } from "@virtari-packages/react-text";
import { THEME_LEAD, ThemeSwitch, startThemeTransition } from "@virtari-packages/react-theme-switch";
import { playWave, themeWave, type WaveFrom } from "@virtari-packages/react-wave";
import { Row, Section } from "../components";
import { SiteThemeContext } from "../siteTheme";

const byBand = themeWave(), byRing = themeWave({ from: "origin" });
const PLACES: { from: WaveFrom; name: string }[] = [{ from: "top", name: "Top" }, { from: "bottom", name: "Bottom" }, { from: "start", name: "Start" }, { from: "end", name: "End" }, { from: "origin", name: "Button" }];

function Checkout() {
  const card = useRef<HTMLDivElement>(null);
  const [paid, setPaid] = useState(false);
  return (
    <Card ref={card}>
      <CardHeader>
        <CardTitle>{paid ? "Payment received" : "Team plan"}</CardTitle>
        <CardDescription>{paid ? "The receipt is in your inbox." : "Five seats, billed each month."}</CardDescription>
      </CardHeader>
      <CardContent>{paid ? <Badge color="success">Paid</Badge> : <Text size="5" weight="semibold">$120</Text>}</CardContent>
      <CardFooter>
        <Button variant={paid ? "outline" : "solid"} onClick={(event) => void playWave({ target: card.current, origin: event.currentTarget, update: () => setPaid(!paid) })}>{paid ? "Start again" : "Pay now"}</Button>
      </CardFooter>
    </Card>
  );
}

export function WavePage() {
  const { dark, setDark } = useContext(SiteThemeContext);
  const [from, setFrom] = useState<WaveFrom>("top"), [shown, setShown] = useState<string | null>(null);
  const theme = dark ? "dark" : "light";

  return (
    <>
      <Section title="Theme" description="The switch turns first, so the choice is seen. A moment later the wave brings the new theme. Dusk comes with dark and the tide with light.">
        <Row>
          <ThemeSwitch look="sky" size="lg" effect={byBand} checked={dark} onCheckedChange={setDark} aria-label="Dark mode, band" />
          <ThemeSwitch look="morph" size="lg" effect={byRing} checked={dark} onCheckedChange={setDark} aria-label="Dark mode, ring" />
        </Row>
      </Section>

      <Section title="A box that changes" description="The wave leaves the button and takes the shape of the card on its way. The new content is behind it.">
        <Checkout />
      </Section>

      <Section title="Confirmation" description="Without an update nothing changes. The wave only says that it worked.">
        <Row>
          <Button variant="soft" onClick={(event) => void playWave({ origin: event.currentTarget })}>Save changes</Button>
        </Row>
      </Section>

      <Section title="Where it begins" description="A band crosses from one side. From a button it takes the shape of what it crosses.">
        <Row>
          <SegmentedControl aria-label="Where the wave begins" value={from} onValueChange={(value) => setFrom(value as WaveFrom)}>
            {PLACES.map((place) => <SegmentedControlItem key={place.from} value={place.from}>{place.name}</SegmentedControlItem>)}
          </SegmentedControl>
          <Button variant="outline" onClick={(event) => void playWave({ from, origin: event.currentTarget })}>Send a wave</Button>
        </Row>
      </Section>

      <Section title="Any theme control" description="A control of your own shows the new choice first. Then it starts the wave with THEME_LEAD.">
        <Row>
          <SegmentedControl aria-label="Theme" value={shown ?? theme} onValueChange={(next) => {
            if (next === (shown ?? theme)) return;
            setShown(next);
            void startThemeTransition(() => { setDark(next === "dark"); setShown(null); }, { effect: byBand, lead: THEME_LEAD });
          }}>
            <SegmentedControlItem value="light">Light</SegmentedControlItem>
            <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
          </SegmentedControl>
        </Row>
      </Section>

      <Section title="Usage" description="Without view transitions the content changes under the wave. With reduced motion, more contrast or data-vds-no-micro it changes in one step.">
        <CodeBlock renderer="static" language="tsx" code={`import { ThemeSwitch, useTheme } from "@virtari-packages/react-theme-switch";
import { playWave, themeWave } from "@virtari-packages/react-wave";

// Once, outside the component.
const effect = themeWave();

const { dark, setPreference } = useTheme();
<ThemeSwitch effect={effect} checked={dark} onCheckedChange={(next) => setPreference(next ? "dark" : "light")} />

// A box that changes.
playWave({ target: card.current, origin: event.currentTarget, update: () => setPaid(true) });

// A confirmation.
playWave({ origin: event.currentTarget });`} />
      </Section>
    </>
  );
}

```
