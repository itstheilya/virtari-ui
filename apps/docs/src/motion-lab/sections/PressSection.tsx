import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { SPRINGS, animateFrames, controlText, prefersReducedMotion, rubberBand, stepSpring, type Spring } from "@virtari-packages/utils";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { ButtonGroup } from "@virtari-packages/react-button-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { Chip, ChipLabel, ChipRemove } from "@virtari-packages/react-chip";
import { CopyButton } from "@virtari-packages/react-copy-button";
import {
  IconArrowRight, IconBell, IconBold, IconCheck, IconChevronRight, IconItalic, IconPlus, IconStar, IconTrash, IconUnderline,
} from "@virtari-packages/react-icons";
import { Toggle } from "@virtari-packages/react-toggle";
import { Demo } from "../Demo";
import "./PressSection.css";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/* ── Action button ── */

type ActionState = "idle" | "working" | "done";

/** One Button through a whole action. Its label box springs to each new width. */
function ActionButton({ children, done, onAction }: { children: ReactNode; done: ReactNode; onAction: () => Promise<unknown> }) {
  const [state, setState] = useState<ActionState>("idle");
  const [width, setWidth] = useState<number>();
  const label = useRef<HTMLSpanElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  // offsetWidth ignores the press scale. Measured again when the font arrives.
  useLayoutEffect(() => {
    const el = label.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setWidth(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const run = async () => {
    if (state !== "idle") return;
    setState("working");
    await onAction();
    if (!alive.current) return;
    setState("done");
    await wait(1800);
    if (alive.current) setState("idle");
  };

  return (
    <>
      <Button size="lg" color={state === "done" ? "success" : "primary"} loading={state === "working"} loadingText="Saving" onClick={run}>
        <span className="lab-press-action" style={{ inlineSize: state === "working" ? 0 : width }}>
          <span ref={label} className="lab-press-action-label">
            <span key={state === "done" ? "done" : "idle"} className="lab-press-action-text" data-state={state}>
              {controlText(state === "done" ? done : children)}
            </span>
          </span>
        </span>
      </Button>
      <span className="vds-sr-only" role="status">{state === "done" ? "Saved" : ""}</span>
    </>
  );
}

/* ── Slide to confirm ── */

type SlideState = "idle" | "pending" | "success";
const CONFIRM_FROM = 0.9;

/**
 * Drag the thumb to the end and let go to confirm; let go early and it springs back.
 * A native range input carries the value, so arrow keys, Home, End and screen reader
 * gestures work, and right-to-left is the browser's own.
 * Adapted from Liquid Glass UI (MIT), see THIRD_PARTY_NOTICES.md.
 */
function SlideToConfirm({ label, pendingLabel, successLabel, onConfirm, resetAfter = 2600 }: {
  label: string;
  pendingLabel: string;
  successLabel: string;
  onConfirm: () => Promise<unknown>;
  resetAfter?: number;
}) {
  const [state, setState] = useState<SlideState>("idle");
  const [value, setValue] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const x = useRef<Spring>({ x: 0, v: 0 });
  const goal = useRef(0);
  const drag = useRef<{ id: number; from: number; start: number; rtl: boolean } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const timers = useRef<{ alive: boolean; reset?: ReturnType<typeof setTimeout> }>({ alive: true });

  useEffect(() => {
    const live = timers.current;
    live.alive = true;
    return () => {
      live.alive = false;
      clearTimeout(live.reset);
      stop.current?.();
      stop.current = null;
    };
  }, []);

  const travel = () => {
    const el = root.current;
    const knob = thumb.current;
    return el && knob ? Math.max(1, el.clientWidth - knob.offsetWidth - 2 * knob.offsetTop) : 1;
  };

  const draw = () => {
    const el = root.current;
    if (!el) return;
    const end = travel();
    const at = x.current.x;
    // Past either end the thumb leans into the wall instead of leaving the track.
    const place = at < 0 ? rubberBand(at, 4) : at > end ? end + rubberBand(at - end, 4) : at;
    const stretch = prefersReducedMotion() ? 0 : Math.min(Math.abs(x.current.v) / 6000, 0.16);
    el.style.setProperty("--slide-x", `${place.toFixed(2)}px`);
    el.style.setProperty("--slide-progress", Math.min(1, Math.max(0, at / end)).toFixed(3));
    el.style.setProperty("--slide-stretch", stretch.toFixed(3));
  };

  const run = () => {
    if (prefersReducedMotion()) {
      x.current = { x: goal.current, v: 0 };
      draw();
      return;
    }
    stop.current ??= animateFrames((dt) => {
      const moving = stepSpring(x.current, goal.current, drag.current ? SPRINGS.drag : SPRINGS.slide, dt);
      draw();
      if (!moving) stop.current = null;
      return moving;
    });
  };

  const send = (share: number) => {
    goal.current = share * travel();
    setValue(Math.round(share * 100));
    run();
  };

  const confirm = async () => {
    send(1);
    setState("pending");
    await onConfirm();
    if (!timers.current.alive) return;
    setState("success");
    timers.current.reset = setTimeout(() => { setState("idle"); send(0); }, resetAfter);
  };

  const down = (event: PointerEvent<HTMLSpanElement>) => {
    if (state !== "idle" || event.button !== 0 || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, from: event.clientX, start: x.current.x, rtl: getComputedStyle(event.currentTarget).direction === "rtl" };
    root.current?.setAttribute("data-held", "");
  };
  const move = (event: PointerEvent<HTMLSpanElement>) => {
    const held = drag.current;
    if (!held || held.id !== event.pointerId) return;
    const at = held.start + (event.clientX - held.from) * (held.rtl ? -1 : 1);
    const end = travel();
    goal.current = at < 0 ? rubberBand(at, 12) : at > end ? end + rubberBand(at - end, 12) : at;
    run();
  };
  const up = (event: PointerEvent<HTMLSpanElement>) => {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    root.current?.removeAttribute("data-held");
    if (event.type === "pointerup" && goal.current >= CONFIRM_FROM * travel()) void confirm();
    else send(0);
  };

  const text = state === "pending" ? pendingLabel : state === "success" ? successLabel : label;
  return (
    <div ref={root} className="lab-press-slide" data-state={state}>
      <span className="lab-press-slide-fill" aria-hidden="true" />
      <span key={text} className="lab-press-slide-label" aria-hidden="true"><span className="vds-control-text">{text}</span></span>
      <input
        type="range" min={0} max={100} step={10} value={value}
        aria-label={label}
        aria-valuetext={state === "idle" ? `${value}%, move to the end to confirm` : text}
        aria-disabled={state !== "idle" || undefined}
        onChange={(event) => {
          if (state !== "idle" || drag.current) return;
          const next = Number(event.target.value);
          if (next >= 100) void confirm(); else send(next / 100);
        }}
        onBlur={() => { if (state === "idle" && !drag.current) send(0); }}
      />
      <span ref={thumb} className="lab-press-slide-thumb" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <span className="lab-press-slide-icon" data-shown={state === "idle"}><IconChevronRight className="lab-press-flip" aria-hidden /></span>
        <span className="lab-press-slide-icon" data-shown={state === "pending"}><span className="lab-press-slide-spinner" /></span>
        <span className="lab-press-slide-icon" data-shown={state === "success"}><IconCheck aria-hidden /></span>
      </span>
      <span className="vds-sr-only" role="status">{state === "idle" ? "" : text}</span>
    </div>
  );
}

/* ── Chips ── */

const TAGS = ["Design", "Invoices", "Research", "Travel", "Hiring", "Q1 goals"];

function TagList() {
  const [tags, setTags] = useState(["Design", "Invoices", "Research"]);
  const [added, setAdded] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const places = useRef(new Map<string, DOMRect>());
  const next = TAGS.find((tag) => !tags.includes(tag));

  const remember = () => {
    places.current.clear();
    list.current?.querySelectorAll<HTMLElement>("[data-key]").forEach((el) => places.current.set(el.dataset.key!, el.getBoundingClientRect()));
  };
  // The chips that stay slide to their new places.
  useLayoutEffect(() => {
    if (!places.current.size || prefersReducedMotion()) return;
    const style = getComputedStyle(document.documentElement);
    const timing = { duration: parseFloat(style.getPropertyValue("--vds-spring-settle-duration")), easing: style.getPropertyValue("--vds-spring-settle").trim() };
    list.current?.querySelectorAll<HTMLElement>("[data-key]").forEach((el) => {
      const from = places.current.get(el.dataset.key!);
      if (!from) return;
      const to = el.getBoundingClientRect();
      const [dx, dy] = [from.left - to.left, from.top - to.top];
      if (dx || dy) el.animate({ translate: [`${dx}px ${dy}px`, "0px 0px"] }, timing);
    });
    places.current.clear();
  }, [tags]);

  const drop = (tag: string) => {
    remember();
    setTags((all) => all.filter((one) => one !== tag));
    setLeaving((all) => all.filter((one) => one !== tag));
  };
  const remove = (tag: string) => {
    const buttons = [...(list.current?.querySelectorAll<HTMLElement>("button") ?? [])];
    const at = tags.indexOf(tag);
    (buttons[at + 1] ?? buttons[at - 1])?.focus({ preventScroll: true });
    if (prefersReducedMotion()) drop(tag);
    else setLeaving((all) => [...all, tag]);
  };

  return (
    <div ref={list} className="lab-press-tags">
      {tags.map((tag) => (
        <Chip
          key={tag} data-key={tag} variant="primary"
          motion={leaving.includes(tag) ? "exit" : added === tag ? "enter" : undefined}
          onAnimationEnd={(event) => { if (event.animationName === "vds-chip-leave") drop(tag); }}
        >
          <ChipLabel>{tag}</ChipLabel>
          <ChipRemove aria-label={`Remove ${tag}`} onClick={() => remove(tag)} />
        </Chip>
      ))}
      <Chip asChild appearance="outline" data-key="add" disabled={!next}>
        <button type="button" disabled={!next} onClick={() => { if (next) { remember(); setAdded(next); setTags([...tags, next]); } }}>
          <IconPlus aria-hidden /> Add tag
        </button>
      </Chip>
    </div>
  );
}

const PORTRAIT = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#f2b48c"/><circle cx="40" cy="33" r="15" fill="#5b3a2e"/><path d="M10 80c2-22 16-29 30-29s28 7 30 29z" fill="#33508f"/></svg>')}`;

export default function PressSection() {
  const [unread, setUnread] = useState(8);
  const [open, setOpen] = useState("Rent and bills");
  const [picture, setPicture] = useState(false);

  return (
    <>
      <Demo title="Button" hint="Press near an edge, hold, then drag away and let go." spec="Down: scale 0.96, quick spring, 190 ms. Up: press spring, 340 ms. Light 120 ms in, 320 ms out. Pull up to 10 px, gel spring back. In Liquid the light flashes, then dims to 16% while held.">
        <div className="lab-press-row">
          <Button size="lg">Create task</Button>
          <Button size="lg" variant="soft">Share note</Button>
          <Button size="lg" variant="outline">Export</Button>
          <Button size="lg" variant="ghost">Cancel</Button>
          <Button size="lg" color="danger" leftSection={<IconTrash aria-hidden />}>Delete file</Button>
          <Button size="lg" variant="soft" disabled>Archived</Button>
        </div>
      </Demo>

      <Demo title="Action button" hint="Save the note. The button closes around the spinner and opens on the result." spec="Width on the settle spring, 350 ms. Label from scale 0.9 and 4 px blur, 200 ms.">
        <ActionButton onAction={() => wait(1300)} done={<><IconCheck aria-hidden /> Saved</>}>Save changes</ActionButton>
      </Demo>

      <Demo title="Button group" hint="Press and drag a joined button: the whole group follows." spec="Joined: one body and one glass, scale 0.98, 190 ms down, 340 ms up. Spaced: each button on its own.">
        <div className="lab-press-row">
          <ButtonGroup attached variant="outline" aria-label="Task view">
            <Button>Day</Button>
            <Button>Week</Button>
            <Button>Month</Button>
          </ButtonGroup>
          <ButtonGroup variant="soft" aria-label="Task actions">
            <Button>Assign</Button>
            <Button>Move</Button>
            <Button iconOnly aria-label="Open task"><IconArrowRight className="lab-press-flip" aria-hidden /></Button>
          </ButtonGroup>
        </div>
      </Demo>

      <Demo wide title="Slide to confirm" hint="Drag the thumb to the end and let go. Let go early and it springs back. With a keyboard, use the arrow keys or End." spec="Drag spring while held, slide spring 330 ms home, 12 px rubber band at the ends, confirms from 90%.">
        <SlideToConfirm label="Slide to send $240" pendingLabel="Sending" successLabel="Sent to Mina" onConfirm={() => wait(1300)} />
      </Demo>

      <Demo title="Toggle and icon button" hint="Switch text styles on and off." spec="Toggle scale 0.95, icon button scale 0.92. 190 ms down, 340 ms up.">
        <Toggle aria-label="Bold" defaultPressed><IconBold aria-hidden /></Toggle>
        <Toggle aria-label="Italic"><IconItalic aria-hidden /></Toggle>
        <Toggle aria-label="Underline"><IconUnderline aria-hidden /></Toggle>
        <Toggle variant="outline"><IconStar aria-hidden /><span className="vds-control-text">Favorite</span></Toggle>
        <Button iconOnly variant="soft" aria-label="Notifications"><IconBell aria-hidden /></Button>
      </Demo>

      <Demo title="Copy button" hint="Copy the wallet address, then watch the icon return." spec="Old icon out in 100 ms, new icon in over 200 ms: scale 0.25, 4 px blur.">
        <span className="lab-press-address"><code>vt1q8f…27ke</code><CopyButton text="vt1q8fx0m4s92u6d27ke" copyLabel="Copy wallet address" /></span>
        <CopyButton variant="soft" copyButtonSize="md" label="Copy link" copiedLabel="Copied" text="https://example.com/notes/42" />
      </Demo>

      <Demo title="Badge count" hint="Receive a message or read one." spec="New number rolls 0.7 em, slide spring 330 ms. Old number leaves in 100 ms.">
        <span className="lab-press-inbox"><span className="vds-control-text">Inbox</span><Badge variant="solid" size="lg">{unread}</Badge></span>
        <Button variant="soft" onClick={() => setUnread((n) => n + 1)}>Receive</Button>
        <Button variant="outline" disabled={unread === 0} onClick={() => setUnread((n) => Math.max(0, n - 1))}>Read one</Button>
      </Demo>

      <Demo wide title="Card" hint="Press a card anywhere. The button inside keeps its own press." spec="Scale 0.985, 190 ms down, 340 ms up. Light 120 ms in, 320 ms out. Never pulled.">
        {[["Rent and bills", "Next payment on 1 January"], ["Trip to Lisbon", "Saved $1,120 of $2,000"]].map(([title, note]) => (
          <Card
            key={title} interactive className="lab-press-card" role="button" tabIndex={0} aria-pressed={open === title}
            onClick={() => setOpen(title!)}
            onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setOpen(title!); } }}
          >
            <CardHeader><CardTitle>{title}</CardTitle><CardDescription>{note}</CardDescription></CardHeader>
            <CardContent>{open === title ? <Badge color="success">Selected</Badge> : <Badge color="neutral">Wallet</Badge>}</CardContent>
          </Card>
        ))}
        <Card interactive className="lab-press-card">
          <CardHeader><CardTitle>Shared budget</CardTitle><CardDescription>Mina and Omid can edit</CardDescription></CardHeader>
          <CardContent><Button size="sm" variant="soft">Invite</Button></CardContent>
        </Card>
      </Demo>

      <Demo title="Chips" hint="Add a tag, then remove one from the middle." spec="In: scale 0.6 to 1, bud spring 400 ms. Out: 120 ms. Neighbors move on the settle spring, 350 ms.">
        <TagList />
      </Demo>

      <Demo title="Avatar" hint="Load the picture in place of the initials." spec="Scale 1.08 to 1 and 4 px blur to none, 200 ms.">
        <Avatar size="xl" fallback="MR" alt="Mina Rad" src={picture ? PORTRAIT : undefined} />
        <Button variant="soft" onClick={() => setPicture((on) => !on)}>{picture ? "Show initials" : "Load picture"}</Button>
      </Demo>
    </>
  );
}
