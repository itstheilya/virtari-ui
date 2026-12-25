import { Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles/global.css";
import "@virtari-packages/react-shaders/styles";
import "./lab.css";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { enableLiquidGlass } from "@virtari-packages/surface-liquid-glass/effect";
import { MotionLab } from "./MotionLab";

/* The docs carry every icon and editor, so they load only when opened. */
const Docs = lazy(async () => {
  await import("../i18n");
  return import("../App");
});

/** The motion lab and the full component docs behind one switch. */
function Live() {
  const [view, setView] = useState(() => (/^#\/?(fa\/|en\/)?[a-z]/.test(location.hash) && location.hash !== "#motion" ? "components" : "motion"));
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  return (
    <>
      {view === "motion" ? <MotionLab /> : <Suspense fallback={<p className="lab-loading" role="status">Loading every component. This is a large download the first time.</p>}><Docs /></Suspense>}
      <div className="lab-switch">
        <SegmentedControl value={view} onValueChange={setView} aria-label="View">
          <SegmentedControlItem value="motion">Motion</SegmentedControlItem>
          <SegmentedControlItem value="components">All components</SegmentedControlItem>
        </SegmentedControl>
      </div>
    </>
  );
}

enableLiquidGlass();

createRoot(document.getElementById("root")!).render(<Live />);
