import { useEffect, useState } from "react";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import PressSection from "./sections/PressSection";
import TravelSection from "./sections/TravelSection";
import SurfacesSection from "./sections/SurfacesSection";
import ControlsSection from "./sections/ControlsSection";
import FeedbackSection from "./sections/FeedbackSection";
import { Hero } from "./Hero";

const SECTIONS = [
  { id: "press", title: "Press", note: "Buttons, chips, cards and anything a finger lands on.", body: PressSection },
  { id: "travel", title: "Travel", note: "A selection that moves from one place to the next.", body: TravelSection },
  { id: "surfaces", title: "Surfaces", note: "Panels that open out of the control that called them.", body: SurfacesSection },
  { id: "controls", title: "Controls", note: "Form fields and switches, including their errors.", body: ControlsSection },
  { id: "feedback", title: "Feedback", note: "Content that opens, arrives, loads or leaves.", body: FeedbackSection },
];

const only = new URLSearchParams(location.search).get("section");

export function MotionLab() {
  const [theme, setTheme] = useState("light");
  const [surface, setSurface] = useState("liquid-glass");
  const [dir, setDir] = useState("ltr");
  const [motion, setMotion] = useState("full");
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.surfaceStyle = surface;
    root.dir = dir;
    root.dataset.motion = motion;
  }, [theme, surface, dir, motion]);

  return (
    <div className="lab">
      <header className="lab-header">
        <h1>Virtari UI</h1>
        <div className="lab-controls">
          <SegmentedControl size="sm" value={theme} onValueChange={setTheme} aria-label="Theme">
            <SegmentedControlItem value="light">Light</SegmentedControlItem>
            <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl size="sm" value={surface} onValueChange={setSurface} aria-label="Surface style">
            <SegmentedControlItem value="liquid-glass">Liquid</SegmentedControlItem>
            <SegmentedControlItem value="glass">Glass</SegmentedControlItem>
            <SegmentedControlItem value="tonal">Tonal</SegmentedControlItem>
            <SegmentedControlItem value="bordered">Bordered</SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl size="sm" value={motion} onValueChange={setMotion} aria-label="Animation">
            <SegmentedControlItem value="full">Animated</SegmentedControlItem>
            <SegmentedControlItem value="none">No animation</SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl size="sm" value={dir} onValueChange={setDir} aria-label="Direction">
            <SegmentedControlItem value="ltr">LTR</SegmentedControlItem>
            <SegmentedControlItem value="rtl">RTL</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </header>
      <main>
        {!only && <Hero />}
        {SECTIONS.filter((s) => !only || s.id === only).map(({ id, title, note, body: Body }) => (
          <section key={id} id={id} className="lab-section">
            <h2>{title}</h2>
            <p>{note}</p>
            <div className="lab-grid"><Body /></div>
          </section>
        ))}
      </main>
    </div>
  );
}
