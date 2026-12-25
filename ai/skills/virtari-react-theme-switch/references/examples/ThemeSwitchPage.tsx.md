# Original documentation page

Source ID: `apps/docs/src/pages/ThemeSwitchPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useContext, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { CodeBlock as VirtariCodeBlock } from "@virtari-packages/react-code";
import {
  ThemeSwitch, startThemeTransition,
  type ThemeSwitchLook, type ThemeTransitionEffect, type ThemeTransitionSide,
} from "@virtari-packages/react-theme-switch";
import "@virtari-packages/react-theme-switch/styles";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import "@virtari-packages/react-segmented-control/styles";
import { Center, Grid } from "@virtari-packages/react-layout";
import { Card } from "@virtari-packages/react-card";
import { Text } from "@virtari-packages/react-text";
import { Section, Row } from "../components";
import { SiteThemeContext } from "../siteTheme";

const LOOKS: { look: ThemeSwitchLook; name: string; effect: ThemeTransitionEffect }[] = [
  { look: "sky", name: "Sky", effect: "water" },
  { look: "liquid", name: "Liquid", effect: "droplet" },
  { look: "dial", name: "Dial", effect: "blinds" },
  { look: "pill", name: "Pill", effect: "circle" },
  { look: "morph", name: "Morph", effect: "ripple" },
  { look: "eclipse", name: "Eclipse", effect: "circle" },
  { look: "horizon", name: "Horizon", effect: "wave" },
  { look: "bulb", name: "Bulb", effect: "droplet" },
  { look: "coin", name: "Coin", effect: "drip" },
];

const EFFECTS: { effect: ThemeTransitionEffect; name: string }[] = [
  { effect: "wave", name: "Wave" },
  { effect: "drip", name: "Drip" },
  { effect: "ripple", name: "Ripple" },
  { effect: "circle", name: "Circle" },
  { effect: "blinds", name: "Blinds" },
  { effect: "water", name: "Water" },
  { effect: "droplet", name: "Droplet" },
  { effect: "fade", name: "Fade" },
];

const SIDES: ThemeTransitionSide[] = ["top", "bottom", "start", "end"];

export function ThemeSwitchPage() {
  const { dark, setDark } = useContext(SiteThemeContext);
  const [from, setFrom] = useState<ThemeTransitionSide>("top");

  return (
    <>
      <Section title="Looks" description="Nine drawings of the same switch. The switch turns first and the page follows. Each one here also shows a page transition.">
        <Grid gap="md">
          {LOOKS.map(({ look, name, effect }) => (
            <Card key={look}>
              <Center intrinsic style={{ gap: "var(--vds-cluster-gap)" }}>
                <ThemeSwitch look={look} effect={effect} size="lg" checked={dark} onCheckedChange={setDark} aria-label={`Dark mode, ${name}`} />
                <Text size="2" tone="muted">{name}</Text>
              </Center>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section title="Page transitions" description="The new theme comes in behind a moving edge. Wave, Drip and Blinds start at one side. Ripple and Circle grow from the control. Water and Droplet bend the page like light through water, in Chromium browsers.">
        <Row>
          <SegmentedControl aria-label="Side" value={from} onValueChange={(value) => setFrom(value as ThemeTransitionSide)}>
            {SIDES.map((side) => <SegmentedControlItem key={side} value={side}>{side[0].toUpperCase() + side.slice(1)}</SegmentedControlItem>)}
          </SegmentedControl>
        </Row>
        <Row>
          {EFFECTS.map(({ effect, name }) => (
            <Button key={effect} variant="outline" onClick={(event) => void startThemeTransition(() => setDark(!dark), { effect, from, origin: event.currentTarget })}>{name}</Button>
          ))}
        </Row>
      </Section>

      <Section title="Sizes" description="xs, sm, md (default), lg, xl. Each is as high as a Button of the same size.">
        {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
          <Row key={size} style={{ alignItems: "center" }}>
            {LOOKS.map(({ look, name }) => <ThemeSwitch key={look} look={look} size={size} checked={dark} onCheckedChange={setDark} aria-label={`Dark mode, ${name} ${size}`} />)}
          </Row>
        ))}
      </Section>

      <Section title="Disabled">
        <Row>
          <ThemeSwitch look="sky" disabled aria-label="Dark mode, disabled" />
          <ThemeSwitch look="morph" disabled defaultChecked aria-label="Dark mode, disabled and on" />
        </Row>
      </Section>

      <Section title="Usage" description="useTheme saves the choice, follows the system until there is one and sets data-theme on the root element.">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { ThemeSwitch, useTheme } from "@virtari-packages/react-theme-switch";
import "@virtari-packages/react-theme-switch/styles";

const { dark, setPreference } = useTheme();

<ThemeSwitch
  look="sky"
  effect="wave"
  checked={dark}
  onCheckedChange={(dark) => setPreference(dark ? "dark" : "light")}
/>`} />
      </Section>

      <Section title="Light, dark or system" description="Any control can run a transition. It shows the new choice first, then starts the transition with THEME_LEAD, so the choice is seen before the page changes.">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { THEME_LEAD, startThemeTransition, useTheme, type ThemePreference } from "@virtari-packages/react-theme-switch";

const { preference, setPreference } = useTheme();
const [chosen, setChosen] = useState(preference);

<SegmentedControl
  aria-label="Theme"
  value={chosen}
  onValueChange={(next) => {
    setChosen(next as ThemePreference);
    void startThemeTransition(() => setPreference(next as ThemePreference), { effect: "wave", lead: THEME_LEAD });
  }}
>
  <SegmentedControlItem value="light">Light</SegmentedControlItem>
  <SegmentedControlItem value="system">System</SegmentedControlItem>
  <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
</SegmentedControl>`} />
      </Section>

      <Section title="No flash on load" description="Put the script in the document's head, before any stylesheet. It sets the saved theme before the first paint.">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { themeScript } from "@virtari-packages/react-theme-switch";

<script dangerouslySetInnerHTML={{ __html: themeScript() }} />`} />
      </Section>
    </>
  );
}

```
