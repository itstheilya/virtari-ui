# Original documentation page

Source ID: `native/apps/example/src/pages/WavePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useContext, useRef, useState } from "react";
import { Button } from "@virtari-packages/native-button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@virtari-packages/native-card";
import { useTheme } from "@virtari-packages/native-core";
import { ThemeSwitch } from "@virtari-packages/native-theme-switch";
import type { ViewRef } from "@virtari-packages/native-utils";
import { Wave, useThemeWave, useWave, type WaveRef } from "@virtari-packages/native-wave";
import { AppThemeContext } from "../appTheme";
import { Demo, DemoRow } from "../Demo";

export function WavePage() {
  const theme = useTheme();
  const { dark, setDark } = useContext(AppThemeContext);
  const [paid, setPaid] = useState(false);
  const themeWave = useThemeWave();
  const box = useRef<WaveRef>(null), pay = useRef<ViewRef>(null), save = useRef<ViewRef>(null);
  const across = useWave(box), wave = useWave();
  return (
    <>
      <Demo title="Theme" description="The switch turns first. Then the wave brings the new theme.">
        <DemoRow><ThemeSwitch look="sky" size="lg" checked={dark} onCheckedChange={setDark} transition={themeWave} /></DemoRow>
      </Demo>
      <Demo title="A box that changes" description="The wave leaves the button, takes the shape of the box and the new content is behind it.">
        <Wave ref={box} radius={theme.radius.card}>
          <Card>
            <CardHeader>
              <CardTitle>{paid ? "Payment received" : "Team plan"}</CardTitle>
              <CardDescription>{paid ? "The receipt is in your inbox." : "$24 each month for five people."}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Button ref={pay} onPress={() => void across({ origin: pay, update: () => setPaid(!paid) })}>{paid ? "Start again" : "Pay now"}</Button>
            </CardFooter>
          </Card>
        </Wave>
      </Demo>
      <Demo title="Confirmation" description="Nothing changes. The wave says that it worked.">
        <DemoRow><Button ref={save} variant="soft" onPress={() => void wave({ origin: save })}>Save changes</Button></DemoRow>
      </Demo>
    </>
  );
}

```
