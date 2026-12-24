import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "@virtari-packages/react-button";
import { prefersReducedMotion } from "@virtari-packages/utils";

const TASKS = ["Send the invoice to Mina", "Review the release notes", "Book the photo studio"];
const TURN = 640;
const INPUT = ["pointerdown", "wheel", "keydown"] as const;

/**
 * A page turns behind a ring of colour that opens from the control pressed.
 * After the sweep of Liquid Glass UI (MIT), see THIRD_PARTY_NOTICES.md, on the
 * browser's own View Transitions instead of WebGL.
 */
export function PageTurn() {
  const [task, setTask] = useState<string | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLElement>(null);

  const turn = (event: MouseEvent<HTMLElement>, next: string | null) => {
    const el = screen.current;
    const change = () => flushSync(() => setTask(next));
    if (!el || prefersReducedMotion()) return change();
    if (!document.startViewTransition) {
      change();
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
      return;
    }
    const box = el.getBoundingClientRect();
    const from = event.currentTarget.getBoundingClientRect();
    const x = from.left + from.width / 2 - box.left;
    const y = from.top + from.height / 2 - box.top;
    const reach = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));

    const root = document.documentElement;
    root.dataset.labTravelTurn = "";
    const transition = document.startViewTransition(change);
    // The page is usable at once: any input ends the turn and still does its work.
    const skip = () => transition.skipTransition();
    // A press during the turn lands on the page itself: hand it to what is under it.
    const hand = (e: globalThis.MouseEvent) => {
      if (e.target === root) document.elementFromPoint(e.clientX, e.clientY)?.closest("button")?.click();
    };
    transition.ready.then(() => {
      INPUT.forEach((type) => addEventListener(type, skip, { capture: true, passive: true }));
      addEventListener("click", hand, { capture: true });
      const timing = { duration: TURN, easing: "cubic-bezier(0.3, 0.1, 0.25, 1)", fill: "both" } as const;
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { ...timing, pseudoElement: "::view-transition-new(lab-travel-screen)" },
      );
      root.animate({ scale: [1, 0.97] }, { ...timing, pseudoElement: "::view-transition-old(lab-travel-screen)" });
      const line = ring.current;
      if (!line) return;
      // The colour rides just outside the opening edge.
      const size = reach * 1.08;
      Object.assign(line.style, { left: `${x - size}px`, top: `${y - size}px`, width: `${size * 2}px`, height: `${size * 2}px` });
      line.animate({ scale: [0, 1] }, { duration: TURN, easing: timing.easing });
      line.animate({ opacity: [0.95, 0.8, 0] }, { duration: TURN, easing: "linear" });
    }, () => {});
    transition.finished.finally(() => {
      INPUT.forEach((type) => removeEventListener(type, skip, { capture: true }));
      // The click of a press that ended the turn comes just after it.
      setTimeout(() => removeEventListener("click", hand, { capture: true }), 400);
      delete root.dataset.labTravelTurn;
    });
  };

  return (
    <div className="lab-travel-turn">
      <div ref={screen} className="lab-travel-screen" data-screen={task ? "task" : "list"}>
        {task ? (
          <>
            <h4>{task}</h4>
            <p>Due Friday. Two files are attached and Mina is waiting for a reply.</p>
            <footer>
              <Button size="sm" onClick={(e) => turn(e, null)}>Mark as done</Button>
              <Button size="sm" variant="ghost" onClick={(e) => turn(e, null)}>Back</Button>
            </footer>
          </>
        ) : (
          <>
            <h4>Today</h4>
            <p>Three tasks left.</p>
            <ul className="lab-travel-list">
              {TASKS.map((name) => (
                <li key={name}>
                  <span>{name}</span>
                  <Button size="xs" variant="soft" aria-label={`Open: ${name}`} onClick={(e) => turn(e, name)}>Open</Button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="lab-travel-ring" aria-hidden="true"><i ref={ring} /></div>
    </div>
  );
}
