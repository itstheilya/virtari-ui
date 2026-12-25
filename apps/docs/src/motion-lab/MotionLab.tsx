import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { ThemeSwitch } from "@virtari-packages/react-theme-switch";
import { Toaster } from "@virtari-packages/react-toast";
import { Toggle } from "@virtari-packages/react-toggle";
import { Hero } from "./Hero";
import { Booking } from "./scenes/Booking";
import { Dashboard } from "./scenes/Dashboard";
import { Gallery } from "./scenes/Gallery";
import { Messages } from "./scenes/Messages";
import { Pay } from "./scenes/Pay";
import { Player } from "./scenes/Player";
import { Settings } from "./scenes/Settings";

const SURFACES = [["liquid-glass", "Liquid glass"], ["glass", "Glass"], ["tonal", "Tonal"], ["bordered", "Bordered"]] as const;

export function MotionLab() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const [surface, setSurface] = useState(() => document.documentElement.dataset.surfaceStyle ?? "liquid-glass");
  const [rtl, setRtl] = useState(() => document.documentElement.dir === "rtl");
  const [moving, setMoving] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.surfaceStyle = surface;
    root.dir = rtl ? "rtl" : "ltr";
    root.dataset.motion = moving ? "full" : "none";
  }, [surface, rtl, moving]);
  /* Set at once, not in an effect: the theme switch pictures the page right after this call. */
  const turn = (next: boolean) => {
    document.documentElement.dataset.theme = next ? "dark" : "light";
    setDark(next);
  };

  return (
    <div className="lab">
      <header className="lab-bar">
        <strong className="lab-bar__name">Virtari UI</strong>
        <ThemeSwitch className="lab-bar__theme" checked={dark} onCheckedChange={turn} />
        <div className="lab-bar__set">
          <Select value={surface} onValueChange={setSurface}>
            <SelectTrigger className="lab-bar__surface" aria-label="Surface style"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SURFACES.map(([value, name]) => <SelectItem key={value} value={value}>{name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Toggle variant="outline" pressed={moving} onPressedChange={setMoving}><span className="vds-control-text">Motion</span></Toggle>
          <Toggle variant="outline" pressed={rtl} onPressedChange={setRtl}><span className="vds-control-text">RTL</span></Toggle>
        </div>
      </header>
      <main>
        <Hero />
        <Pay />
        <Player />
        <Booking />
        <Messages />
        <Dashboard />
        <Settings />
        <Gallery />
      </main>
      {createPortal(<Toaster position="top-center" />, document.body)}
    </div>
  );
}
