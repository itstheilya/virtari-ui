import { memo, useEffect, useId, useMemo, useState } from "react";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { BottomNav, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { Label } from "@virtari-packages/react-label";
import { Nav, NavItem, NavList } from "@virtari-packages/react-nav";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { Toggle } from "@virtari-packages/react-toggle";
import { IconArrowsShuffle, IconHeart, IconHeartFilled, IconHome, IconPlayerPauseFilled, IconPlayerPlayFilled, IconPlayerSkipBackFilled, IconPlayerSkipForwardFilled, IconPlaylist, IconRadio, IconRepeat, IconSearch, IconUser, IconVolume, IconVolumeOff } from "@virtari-packages/react-icons";

type Track = { id: string; title: [en: string, fa: string]; artist: [en: string, fa: string]; seconds: number; art: number };
const TRACKS: Track[] = [
  { id: "slow", title: ["Slow Light", "نور آرام"], artist: ["Noor Vale", "نور واله"], seconds: 222, art: 0 },
  { id: "paper", title: ["Paper Lanterns", "فانوس‌های کاغذی"], artist: ["Kite Season", "فصل بادبادک"], seconds: 245, art: 1 },
  { id: "north", title: ["Northern Line", "خط شمالی"], artist: ["Ana Brandt", "آنا برانت"], seconds: 198, art: 2 },
  { id: "salt", title: ["Salt and Neon", "نمک و نئون"], artist: ["Lowlands", "دشت‌ها"], seconds: 177, art: 3 },
  { id: "after", title: ["Afterimage", "پس‌تصویر"], artist: ["Noor Vale", "نور واله"], seconds: 271, art: 1 },
];
const LISTS: [art: number, en: string, fa: string, count: number][] = [
  [2, "Night drive", "رانندگی شبانه", 42],
  [3, "Deep focus", "تمرکز عمیق", 118],
  [1, "Sunday slow", "یکشنبهٔ آرام", 27],
];
/* The shape of one song: quiet start, two rises, a long tail. Fixed, so the picture never changes between renders. */
const WAVE = Array.from({ length: 56 }, (_, i) => {
  const at = i / 55;
  const body = 0.34 + 0.4 * Math.sin(at * Math.PI) ** 0.7 + 0.16 * Math.sin(at * 17) * Math.sin(at * 5.3);
  const grain = ((i * 37) % 11) / 11 - 0.5;
  return Math.round(Math.min(1, Math.max(0.14, body + grain * 0.3)) * 100) / 100;
});
const stop = (event: { preventDefault: () => void }) => event.preventDefault();

export function useStageState() {
  const [tab, setTab] = useState("player");
  const [place, setPlace] = useState("#listen");
  const [track, setTrack] = useState(0);
  const [at, setAt] = useState(84);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolume] = useState(64);
  const [muted, setMuted] = useState(false);
  const [output, setOutput] = useState("speaker");
  const [lossless, setLossless] = useState(true);
  const [even, setEven] = useState(false);
  const length = TRACKS[track].seconds;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setAt(now => now + 1), 1000);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => {
    if (at < length) return;
    setAt(0);
    if (!repeat) setTrack(now => (now + 1) % TRACKS.length);
  }, [at, length, repeat]);
  return useMemo(() => ({ tab, setTab, place, setPlace, track, setTrack, at, setAt, playing, setPlaying, liked, setLiked, shuffle, setShuffle, repeat, setRepeat, volume, setVolume, muted, setMuted, output, setOutput, lossless, setLossless, even, setEven }),
    [tab, place, track, at, playing, liked, shuffle, repeat, volume, muted, output, lossless, even]);
}
export type StageState = ReturnType<typeof useStageState>;

/** Record sleeves, drawn from the brand and accent tokens: circles and level lines only. */
function Art({ kind, className = "" }: { kind: number; className?: string }) {
  const id = useId();
  return (
    <svg className={`art ${className}`} data-art={kind} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      {kind === 0 && <>
        <clipPath id={id}><circle cx="84" cy="108" r="60" /></clipPath>
        <circle className="art-ring" cx="100" cy="100" r="92" />
        <circle className="art-a" cx="84" cy="108" r="60" />
        <circle className="art-b" cx="132" cy="84" r="42" />
        <circle className="art-c" cx="132" cy="84" r="42" clipPath={`url(#${id})`} />
        <path className="art-line" d="M0 168H200" />
      </>}
      {kind === 1 && <>
        {[88, 70, 52, 34].map(r => <circle key={r} className="art-ring" cx="100" cy="100" r={r} />)}
        <circle className="art-b" cx="100" cy="100" r="18" />
        <circle className="art-a" cx="162" cy="100" r="8" />
      </>}
      {kind === 2 && <>
        <clipPath id={id}><path d="M0 0H200V96H0zM0 104H200V116H0zM0 126H200V136H0zM0 148H200V156H0zM0 170H200V176H0z" /></clipPath>
        <circle className="art-a" cx="100" cy="108" r="64" clipPath={`url(#${id})`} />
        <circle className="art-b" cx="150" cy="44" r="10" />
      </>}
      {kind === 3 && <>
        <circle className="art-a" cx="52" cy="100" r="30" />
        <circle className="art-c" cx="100" cy="100" r="30" />
        <circle className="art-b" cx="148" cy="100" r="30" />
        <path className="art-line" d="M0 150H200M0 50H200" />
      </>}
    </svg>
  );
}

/** One small music app. A player screen when its frame is narrow, a sidebar app when it is wide.
 *  It knows nothing about surface modes: the frame around it sets them. What plays and what is set lives
 *  outside it, so the same app can stand in two modes at once while one is pulled over the other. */
export const StageApp = memo(function StageApp({ persian, state }: { persian: boolean; state: StageState }) {
  const id = useId();
  const t = (en: string, fa: string) => (persian ? fa : en);
  const locale = persian ? "fa-IR" : "en-US";
  const number = (value: number) => value.toLocaleString(locale, { useGrouping: false });
  const clock = (seconds: number) => `${number(Math.floor(seconds / 60))}:${(seconds % 60).toLocaleString(locale, { minimumIntegerDigits: 2 })}`;
  const { tab, setTab, place, setPlace, track, setTrack, at, setAt, playing, setPlaying, liked, setLiked, shuffle, setShuffle, repeat, setRepeat, volume, setVolume, muted, setMuted, output, setOutput, lossless, setLossless, even, setEven } = state;
  const go = (href: string) => (event: { preventDefault: () => void }) => { event.preventDefault(); setPlace(href); };
  const now = TRACKS[track];
  const jump = (step: number) => { setTrack((track + step + TRACKS.length) % TRACKS.length); setAt(0); };
  const pick = (index: number) => { if (index === track) setPlaying(on => !on); else { setTrack(index); setAt(0); setPlaying(true); } };
  const loud = muted ? 0 : volume;
  return (
    <div className="app" data-tab={tab}>
      <aside className="app-side">
        <div className="app-me"><Avatar size="sm" fallback="SA" colorKey="sa" /><div><strong>{t("Sara Amini", "سارا امینی")}</strong><span>{t("Family plan", "طرح خانواده")}</span></div></div>
        <Nav aria-label={t("Sections", "بخش‌ها")} orientation="vertical" variant="filled" currentPath={place}>
          <NavList>
            <NavItem href="#listen" icon={<IconHome size={18} />} label={t("Listen now", "همین حالا")} onClick={go("#listen")} />
            <NavItem href="#search" icon={<IconSearch size={18} />} label={t("Search", "جست‌وجو")} onClick={go("#search")} />
            <NavItem href="#library" icon={<IconPlaylist size={18} />} label={t("Library", "کتابخانه")} onClick={go("#library")} />
            <NavItem href="#radio" icon={<IconRadio size={18} />} label={t("Radio", "رادیو")} onClick={go("#radio")} />
          </NavList>
        </Nav>
        <div className="app-lists">
          <p className="app-cap">{t("Playlists", "فهرست‌ها")}</p>
          <ul>{LISTS.map(([art, en, fa, count]) => (
            <li key={en}><Art kind={art} className="app-thumb" /><span><strong>{t(en, fa)}</strong><small>{t(`${count} tracks`, `${number(count)} قطعه`)}</small></span></li>
          ))}</ul>
        </div>
      </aside>
      <div className="app-main">
        <SegmentedControl className="app-tabs" fullWidth value={tab} onValueChange={setTab} aria-label={t("View", "نما")}>
          <SegmentedControlItem value="player">{t("Player", "پخش")}</SegmentedControlItem>
          <SegmentedControlItem value="queue">{t("Up next", "بعدی‌ها")}</SegmentedControlItem>
          <SegmentedControlItem value="sound">{t("Sound", "صدا")}</SegmentedControlItem>
        </SegmentedControl>
        <div className="app-panels">
          <div className="app-panel" data-panel="player">
            <Card className="app-player">
              <CardContent>
                <Art kind={now.art} className="app-cover" />
                <div className="app-now">
                  <div className="app-row">
                    <p className="app-cap">{t("Glass Hours, 2026", "ساعت‌های شیشه‌ای، ۱۴۰۵")}</p>
                    {lossless && <Badge size="sm" variant="soft" color="neutral">{t("Lossless", "بدون افت")}</Badge>}
                  </div>
                  <div className="app-row">
                    <div className="app-title"><h3>{t(...now.title)}</h3><p>{t(...now.artist)}</p></div>
                    <Toggle pressed={liked} onPressedChange={setLiked} aria-label={t("Favourite", "علاقه‌مندی")}>{liked ? <IconHeartFilled size={20} /> : <IconHeart size={20} />}</Toggle>
                  </div>
                  {/* Transport runs left to right in every language, as on any player. */}
                  <div className="app-seek" dir="ltr">
                    <div className="app-wave" aria-hidden="true">{WAVE.map((height, i) => <i key={i} data-on={i / WAVE.length < at / now.seconds || undefined} style={{ "--wave": height } as React.CSSProperties} />)}</div>
                    <Slider dir="ltr" aria-label={t("Position in the track", "جای پخش در قطعه")} min={0} max={now.seconds} step={1} value={[at]} onValueChange={([value]) => setAt(Math.min(value, now.seconds - 1))} />
                  </div>
                  <div className="app-deck" dir="ltr">
                    <b className="app-time">{clock(at)}</b>
                    <div className="app-keys">
                      <Toggle pressed={shuffle} onPressedChange={setShuffle} aria-label={t("Shuffle", "پخش درهم")}><IconArrowsShuffle size={20} /></Toggle>
                      <Button iconOnly variant="ghost" color="contrast" size="lg" aria-label={t("Previous track", "قطعهٔ قبلی")} onClick={() => jump(-1)}><IconPlayerSkipBackFilled size={22} /></Button>
                      <Button className="app-play" iconOnly size="xl" aria-label={playing ? t("Pause", "مکث") : t("Play", "پخش")} onClick={() => setPlaying(on => !on)}>{playing ? <IconPlayerPauseFilled size={26} /> : <IconPlayerPlayFilled size={26} />}</Button>
                      <Button iconOnly variant="ghost" color="contrast" size="lg" aria-label={t("Next track", "قطعهٔ بعدی")} onClick={() => jump(1)}><IconPlayerSkipForwardFilled size={22} /></Button>
                      <Toggle pressed={repeat} onPressedChange={setRepeat} aria-label={t("Repeat this track", "تکرار این قطعه")}><IconRepeat size={20} /></Toggle>
                    </div>
                    <span className="app-time">{clock(now.seconds)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="app-panel" data-panel="queue">
            <Card>
              <CardHeader><div className="app-row"><CardTitle>{t("Up next", "بعدی‌ها")}</CardTitle><Badge variant="soft" color="neutral">{t(`${TRACKS.length} tracks, 18 min`, `${number(TRACKS.length)} قطعه، ۱۸ دقیقه`)}</Badge></div></CardHeader>
              <CardContent>
                <ul className="app-list">{TRACKS.map((item, index) => (
                  <li key={item.id} data-current={index === track || undefined}>
                    <Art kind={item.art} className="app-thumb" />
                    <span className="app-track"><strong>{t(...item.title)}</strong><small>{t(...item.artist)}</small></span>
                    <span className="app-time">{clock(item.seconds)}</span>
                    <Button iconOnly size="sm" variant={index === track ? "soft" : "ghost"} color={index === track ? "primary" : "contrast"} aria-label={index === track && playing ? t(`Pause ${item.title[0]}`, `مکث ${item.title[1]}`) : t(`Play ${item.title[0]}`, `پخش ${item.title[1]}`)} onClick={() => pick(index)}>
                      {index === track && playing ? <IconPlayerPauseFilled size={16} /> : <IconPlayerPlayFilled size={16} />}
                    </Button>
                  </li>
                ))}</ul>
              </CardContent>
            </Card>
          </div>
          <div className="app-panel" data-panel="sound">
            <Card>
              <CardHeader><div className="app-row"><CardTitle>{t("Sound", "صدا")}</CardTitle><p className="app-figure">{number(loud)}<small>{t("%", "٪")}</small></p></div></CardHeader>
              <CardContent>
                <div className="app-row app-volume">
                  <Toggle pressed={muted} onPressedChange={setMuted} aria-label={t("Mute", "بی‌صدا")}>{muted ? <IconVolumeOff size={20} /> : <IconVolume size={20} />}</Toggle>
                  <Slider aria-label={t("Volume", "بلندی صدا")} min={0} max={100} step={1} value={[loud]} onValueChange={([value]) => { setVolume(value); setMuted(false); }} />
                </div>
                <SegmentedControl fullWidth size="sm" value={output} onValueChange={setOutput} aria-label={t("Play on", "پخش روی")}>
                  <SegmentedControlItem value="speaker">{t("Speaker", "بلندگو")}</SegmentedControlItem>
                  <SegmentedControlItem value="phones">{t("Headphones", "هدفون")}</SegmentedControlItem>
                </SegmentedControl>
                <div className="app-sets">
                  <div className="app-row"><Label htmlFor={`${id}-lossless`}><span>{t("Lossless", "بدون افت")}</span><small>{t("24-bit, 96 kHz", "۲۴ بیت، ۹۶ کیلوهرتز")}</small></Label><Switch id={`${id}-lossless`} checked={lossless} onCheckedChange={setLossless} /></div>
                  <div className="app-row"><Label htmlFor={`${id}-even`}><span>{t("Even volume", "صدای یکدست")}</span><small>{t("Same level for every track", "یک سطح برای همهٔ قطعه‌ها")}</small></Label><Switch id={`${id}-even`} checked={even} onCheckedChange={setEven} /></div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <BottomNav className="app-dock" position="static" safeArea={false} currentPath={place} aria-label={t("Sections", "بخش‌ها")}>
        <BottomNavItem href="#listen" icon={<IconHome size={22} />} label={t("Listen", "شنیدن")} onClick={go("#listen")} />
        <BottomNavItem href="#search" icon={<IconSearch size={22} />} label={t("Search", "جست‌وجو")} onClick={go("#search")} />
        <BottomNavItem href="#library" icon={<IconPlaylist size={22} />} label={t("Library", "کتابخانه")} onClick={go("#library")} />
        <BottomNavItem href="#you" icon={<IconUser size={22} />} label={t("You", "شما")} onClick={go("#you")} />
      </BottomNav>
    </div>
  );
});
