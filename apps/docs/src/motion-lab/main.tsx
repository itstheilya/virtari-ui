import { Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles/global.css";
import "@virtari-packages/react-shaders/styles";
import "./lab.css";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { enableCrystalGlass } from "@virtari-packages/surface-crystal-glass/effect";
import type { Settings } from "../App";
import { MotionLab } from "./MotionLab";

/* The docs carry every icon and editor, so they load only when opened. */
const Docs = lazy(async () => {
  await import("../i18n");
  return import("../App");
});

/** The look, theme and direction chosen on the motion page, for the docs opened from it. */
function look(): Partial<Settings> {
  const { surfaceStyle, theme } = document.documentElement.dataset;
  if (!surfaceStyle) return {};
  return { surfaceStyle: surfaceStyle as Settings["surfaceStyle"], dark: theme === "dark", direction: document.documentElement.dir === "rtl" ? "rtl" : "ltr" };
}

/** The motion lab and the full component docs behind one switch. */
function Live() {
  const [view, setView] = useState(() => (/^#\/?(fa\/|en\/)?[a-z]/.test(location.hash) && location.hash !== "#motion" ? "components" : "motion"));
  const [start, setStart] = useState<Partial<Settings>>({});
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  return (
    <>
      {view === "motion" ? <MotionLab /> : <Suspense fallback={<p className="lab-loading" role="status">Loading every component. This is a large download the first time.</p>}><Docs start={start} /></Suspense>}
      <div className="lab-switch">
        <SegmentedControl value={view} onValueChange={(next) => { setStart(look()); setView(next); }} aria-label="View">
          <SegmentedControlItem value="motion">Motion</SegmentedControlItem>
          <SegmentedControlItem value="components">All components</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </>
  );
}

enableCrystalGlass(null, { mode: "liquid" });

createRoot(document.getElementById("root")!).render(<Live />);
