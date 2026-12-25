import { useRef, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { Label } from "@virtari-packages/react-label";
import { Switch } from "@virtari-packages/react-switch";
import type { SurfaceChoice, SurfaceStyle } from "../App";
import { Liquid } from "./Liquid";
import type { Wake } from "./liquid";
import { useStageState } from "./StageApp";
import { SURFACES, SURFACE_CHOICES } from "./surfaces";
import { useSite } from "./useSite";

type StageProps = { dark: boolean; worn: SurfaceChoice; onWear: (style: SurfaceChoice) => void };

/** One interface in six surface modes: the row of panels, and what the open mode means. Crystal glass is the liquid panel holding still. */
export function Stage({ dark, worn, onWear }: StageProps) {
  const { say, pick, fa } = useSite();
  /* Glass is open first: three closed modes stand before it and one after, so both seams have something to pull. */
  const [mode, setMode] = useState<SurfaceStyle>("glass");
  const [still, setStill] = useState(false);
  const [persian, setPersian] = useState(fa);
  const state = useStageState();
  /* For the light behind the seam: `wake.current` holds { x, y, pull, open } and is rewritten on every frame of motion. */
  const wake = useRef<Wake | null>(null);
  const info = SURFACES.find(surface => surface.id === mode)!;
  const crystal = mode === "liquid-glass" && still;
  const choice: SurfaceChoice = crystal ? "crystal" : mode;
  const name = SURFACE_CHOICES.find(option => option.id === choice)!.name;

  /* Tonal comes with the tokens. Every other mode is an install of its own, so an app ships only what it uses. */
  const install = mode === "tonal" ? "npx virtari init" : `npx virtari add surface-${crystal ? "crystal-glass" : mode}`;

  return (
    <div className="stage">
      <Liquid mode={mode} crystal={crystal} onMode={setMode} dark={dark} persian={persian} state={state} wake={wake} />
      <div className="stage-foot">
        <p aria-live="polite"><strong>{pick(name)}.</strong> {pick(info.by)}. {say("For", "برای")} {pick(info.use).toLocaleLowerCase()}.</p>
        <span className="site-command stage-install" dir="ltr"><code>{install}</code><CopyButton text={install} copyLabel={say("Copy install command for this mode", "کپی فرمان نصب این سبک")} /></span>
        <div className="stage-options">
          {mode === "liquid-glass" && <span className="stage-switch"><Label htmlFor="stage-crystal">{say("Crystal glass", "شیشهٔ کریستال")}</Label><Switch id="stage-crystal" checked={still} onCheckedChange={setStill} /></span>}
          <span className="stage-switch"><Label htmlFor="stage-rtl">{say("Right to left", "راست به چپ")}</Label><Switch id="stage-rtl" checked={persian} onCheckedChange={setPersian} /></span>
          <Button size="sm" variant="outline" color="contrast" disabled={worn === choice} onClick={() => onWear(choice)}>{worn === choice ? say("On the whole site", "روی کل سایت") : say("Use on the whole site", "استفاده در کل سایت")}</Button>
        </div>
      </div>
    </div>
  );
}
