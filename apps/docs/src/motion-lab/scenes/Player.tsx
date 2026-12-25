import { useEffect, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { Card } from "@virtari-packages/react-card";
import { IconArrowsShuffle, IconHeart, IconPlayerPauseFilled, IconPlayerPlayFilled, IconPlayerSkipBackFilled, IconPlayerSkipForwardFilled } from "@virtari-packages/react-icons";
import { Slider } from "@virtari-packages/react-slider";
import { Toggle } from "@virtari-packages/react-toggle";
import cover from "../../assets/mesh/molten.avif";
import { Scene } from "./Scene";

const LENGTH = 214;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A player whose glass panel lies over the cover picture. */
export function Player() {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(72);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setAt((now) => (now + 1) % LENGTH), 1000);
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <Scene title="Now playing" hint="Drag the track, then press play." layout="flip">
      <div className="lab-player">
        <img className="lab-player__cover" src={cover} alt="" />
        <Card className="lab-player__panel">
          <div className="lab-player__title">
            <div>
              <strong>Night Drive</strong>
              <span>Odessa Vale</span>
            </div>
            <Toggle size="lg" aria-label="Like"><IconHeart aria-hidden /></Toggle>
          </div>
          <Slider value={[at]} onValueChange={([next]) => setAt(next ?? 0)} max={LENGTH} aria-label="Position" />
          <div className="lab-player__times"><span>{clock(at)}</span><span>{clock(LENGTH)}</span></div>
          <div className="lab-player__keys">
            <Toggle size="lg" aria-label="Shuffle"><IconArrowsShuffle aria-hidden /></Toggle>
            <Button size="xl" variant="ghost" color="contrast" iconOnly aria-label="Previous" onClick={() => setAt(0)}><IconPlayerSkipBackFilled size={22} aria-hidden /></Button>
            <Button size="2xl" iconOnly aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>
              {playing ? <IconPlayerPauseFilled size={26} aria-hidden /> : <IconPlayerPlayFilled size={26} aria-hidden />}
            </Button>
            <Button size="xl" variant="ghost" color="contrast" iconOnly aria-label="Next" onClick={() => setAt(0)}><IconPlayerSkipForwardFilled size={22} aria-hidden /></Button>
            <span className="lab-player__spacer" aria-hidden="true" />
          </div>
        </Card>
      </div>
    </Scene>
  );
}
