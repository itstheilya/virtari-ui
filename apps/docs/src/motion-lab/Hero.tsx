import { useState } from "react";
import { BottomNav, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import { Button } from "@virtari-packages/react-button";
import { Card, CardDescription, CardTitle } from "@virtari-packages/react-card";
import { IconBell, IconHeart, IconHome, IconPlayerPlay, IconSearch, IconUser } from "@virtari-packages/react-icons";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Shader, fluted, mesh, silk, type ShaderDefinition } from "@virtari-packages/react-shaders";

const RANGES = ["Day", "Week", "Month", "Year"];
const SCENES = { grid: null, mesh, silk, fluted } satisfies Record<string, ShaderDefinition | null>;
type Scene = keyof typeof SCENES;
/* Four wide tabs do not fit a phone without breaking a label, so there they keep their own width. */
const WIDE = matchMedia("(min-width: 600px)").matches;
const NAV = [["Home", IconHome], ["Search", IconSearch], ["Alerts", IconBell], ["Profile", IconUser]] as const;

/** The first thing on the page: glass tabs to hold and drag, over a background of your choice. */
export function Hero() {
  const [range, setRange] = useState("Week");
  const [scene, setScene] = useState<Scene>("mesh");
  const [place, setPlace] = useState("Home");
  const shader: ShaderDefinition | null = SCENES[scene];
  return (
    <section className="lab-hero" aria-label="Liquid glass tabs">
      <div className="lab-hero__scene" data-scene={scene} aria-hidden="true">
        {shader && <Shader key={scene} shader={shader} strength="vivid" motion="still" style={{ position: "absolute", inset: 0 }} />}
      </div>
      <SegmentedControl className="lab-hero__tabs" size="lg" fullWidth={WIDE} value={range} onValueChange={setRange} aria-label="Range">
        {RANGES.map((name) => <SegmentedControlItem key={name} value={name}>{name}</SegmentedControlItem>)}
      </SegmentedControl>
      <h1 className="lab-hero__hint">Hold a tab and drag it along</h1>
      <div className="lab-hero__row">
        <Button size="xl" variant="outline" color="contrast"><IconPlayerPlay size={20} aria-hidden /> Play</Button>
        <Button size="xl">Get started</Button>
        <Button size="xl" variant="outline" color="contrast" iconOnly aria-label="Like"><IconHeart size={22} aria-hidden /></Button>
      </div>
      <Card className="lab-hero__card">
        <CardTitle>{range === "Day" ? "Today" : `This ${range.toLowerCase()}`}</CardTitle>
        <CardDescription>{{ Day: "6 km on foot", Week: "42 km on foot", Month: "168 km on foot", Year: "1,940 km on foot" }[range]}</CardDescription>
      </Card>
      <BottomNav className="lab-hero__nav" position="static" variant="floating" aria-label="Example app">
        {NAV.map(([name, Icon]) => (
          <BottomNavItem key={name} href={`#${name}`} icon={<Icon size={22} />} label={name} active={place === name} onClick={(e) => { e.preventDefault(); setPlace(name); }} />
        ))}
      </BottomNav>
      <SegmentedControl className="lab-hero__scenes" value={scene} onValueChange={(next) => setScene(next as Scene)} aria-label="Background">
        {Object.keys(SCENES).map((name) => <SegmentedControlItem key={name} value={name}>{name[0]!.toUpperCase() + name.slice(1)}</SegmentedControlItem>)}
      </SegmentedControl>
    </section>
  );
}
