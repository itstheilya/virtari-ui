import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { IconArchive, IconArrowBackUp, IconHeart, IconPlayerPlay, IconTrash } from "@virtari-packages/react-icons";
import { Label } from "@virtari-packages/react-label";
import { Slider } from "@virtari-packages/react-slider";
import { Demo } from "../Demo";
import "./GlassSection.css";

const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

function DragLens() {
  const lens = useRef<HTMLDivElement>(null);
  const at = useRef({ x: 0, y: 0 });
  const from = useRef<{ x: number; y: number } | null>(null);

  const moveTo = (x: number, y: number) => {
    const el = lens.current!;
    const room = el.parentElement!;
    at.current = { x: clamp(x, (room.clientWidth - el.offsetWidth) / 2), y: clamp(y, (room.clientHeight - el.offsetHeight) / 2) };
    el.style.translate = `${at.current.x}px ${at.current.y}px`;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { x: e.clientX - at.current.x, y: e.clientY - at.current.y };
  };
  const move = (e: PointerEvent) => {
    if (from.current) moveTo(e.clientX - from.current.x, e.clientY - from.current.y);
  };
  const up = () => { from.current = null; };
  const key = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    moveTo(at.current.x + step[0] * 16, at.current.y + step[1] * 16);
  };

  return (
    <div className="lab-glass-page">
      <div className="lab-glass-shapes" aria-hidden="true"><i /><i /><i /></div>
      <p>Glass does not hide what is under it. It gathers the light at its edge, so a line of text runs straight through the middle and curls where the surface turns away.</p>
      <p>Move it over a word, a circle or the grid. The middle stays flat and easy to read. Only the rim bends, the way the edge of a thick lens does on a printed page.</p>
      <div
        ref={lens} className="lab-glass-lens" data-vds-liquid="" tabIndex={0}
        role="group" aria-label="Glass lens. Move it with the arrow keys."
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      />
    </div>
  );
}

const MAIL = [
  ["Sara Lind", "Invoice for November", "#e5484d"], ["Omid Rad", "Photos from the trip", "#0091ff"],
  ["Studio Nord", "Poster, second draft", "#30a46c"], ["Mina Park", "Dinner on Friday?", "#f5a524"],
  ["Bank", "Your statement is ready", "#8e4ec6"], ["Jonas Berg", "Notes from the call", "#12a594"],
  ["Library", "Two books are due", "#e93d82"], ["Ava Stone", "New keys for the office", "#3e63dd"],
  ["Post", "Your parcel is on its way", "#f76808"], ["Karim Aziz", "Schedule for next week", "#46a758"],
];

function ScrollToolbar() {
  return (
    <div className="lab-glass-mail">
      <div className="lab-glass-list" tabIndex={0} role="region" aria-label="Inbox">
        {MAIL.map(([name, subject, color]) => (
          <div key={name} className="lab-glass-row">
            <i style={{ background: color }} aria-hidden="true">{name[0]}</i>
            <span><b>{name}</b>{subject}</span>
          </div>
        ))}
      </div>
      <div className="lab-glass-toolbar" data-vds-liquid="" role="group" aria-label="Message actions">
        <Button variant="ghost" size="sm"><IconArrowBackUp size={18} aria-hidden /> Reply</Button>
        <Button variant="ghost" size="sm"><IconArchive size={18} aria-hidden /> Archive</Button>
        <Button variant="ghost" size="sm" aria-label="Delete"><IconTrash size={18} aria-hidden /></Button>
      </div>
    </div>
  );
}

function Tuner() {
  const [bend, setBend] = useState(26);
  const [blur, setBlur] = useState(6);
  const [tint, setTint] = useState(35);
  const style = {
    "--vds-liquid-depth": 20,
    "--vds-liquid-bend": bend,
    "--vds-surface-backdrop": `blur(${blur}px) saturate(1.8) var(--vds-glass-tone)`,
    "--vds-surface-bg": `color-mix(in oklch, var(--vds-color-surface-container-low) ${tint}%, transparent)`,
  } as CSSProperties;
  const rows = [
    { name: "Bend", value: bend, set: setBend, max: 60, unit: " px" },
    { name: "Blur", value: blur, set: setBlur, max: 20, unit: " px" },
    { name: "Tint", value: tint, set: setTint, max: 100, unit: "%" },
  ];
  return (
    <div className="lab-glass-stripes">
      <Card style={style}>
        <CardHeader>
          <CardTitle>Your glass</CardTitle>
          <CardDescription>The rim shows the page sharper than the middle.</CardDescription>
        </CardHeader>
        <CardContent className="lab-glass-tuner">
          {rows.map(({ name, value, set, max, unit }) => (
            <div key={name}>
              <Label>{name}<bdi>{value}{unit}</bdi></Label>
              <Slider aria-label={name} value={[value]} max={max} onValueChange={([next]) => set(next)} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Picture() {
  return (
    <div className="lab-glass-picture">
      <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="lab-glass-sky" x2="0" y2="1"><stop stopColor="#2b5fd9" /><stop offset=".55" stopColor="#ff9a76" /><stop offset="1" stopColor="#ffd6a0" /></linearGradient>
          <pattern id="lab-glass-field" width="46" height="34" patternUnits="userSpaceOnUse">
            <rect width="46" height="34" fill="#1f6b4a" /><path d="M10 34V14M33 34V22" stroke="#7fd08a" strokeWidth="2" />
            <circle cx="10" cy="11" r="7" fill="#ff4d6d" /><circle cx="10" cy="11" r="2.5" fill="#ffe066" /><circle cx="33" cy="20" r="6" fill="#fff" /><circle cx="33" cy="20" r="2" fill="#f59f00" />
          </pattern>
        </defs>
        <rect width="800" height="420" fill="url(#lab-glass-sky)" />
        <circle cx="560" cy="150" r="58" fill="#fff3c4" />
        <path d="M0 250 130 110l90 90 120-130 170 180 110-90 180 110v200H0Z" fill="#54478c" />
        <path d="M130 110 92 151l24-6 14 14 18-16 22 6ZM340 70l-44 48 26-6 18 18 20-18 26 6Z" fill="#fff" />
        <path d="M0 290 180 200l160 80 200-70 260 90v120H0Z" fill="#2c6e8f" />
        <rect y="290" width="800" height="130" fill="url(#lab-glass-field)" />
      </svg>
      <Card className="lab-glass-player">
        <CardHeader>
          <CardTitle>Evening in the valley</CardTitle>
          <CardDescription>Field recording, 4 minutes</CardDescription>
        </CardHeader>
      </Card>
      <div className="lab-glass-actions">
        <button type="button" className="lab-glass-round" data-vds-liquid="" aria-label="Play"><IconPlayerPlay size={26} aria-hidden /></button>
        <button type="button" className="lab-glass-round" data-vds-liquid="" aria-label="Like"><IconHeart size={26} aria-hidden /></button>
      </div>
    </div>
  );
}

export default function GlassSection() {
  return (
    <>
      <Demo wide title="Glass lens" hint="Drag the lens, or focus it and use the arrow keys." spec="40 px rim, looks 30 px inwards at the edge, colors part by 1.5%">
        <DragLens />
      </Demo>
      <Demo title="Toolbar over a list" hint="Scroll the list under the toolbar." spec="Standard surface: 16 px blur in the middle, bent and almost sharp at the rim">
        <ScrollToolbar />
      </Demo>
      <Demo title="Make your own glass" hint="Move the sliders." spec="--vds-liquid-bend, blur of --vds-surface-backdrop, fill of --vds-surface-bg">
        <Tuner />
      </Demo>
      <Demo wide title="Over a busy picture" hint="Look at the rims. The text keeps its contrast." spec="A standard card and two round controls, no special settings">
        <Picture />
      </Demo>
    </>
  );
}
