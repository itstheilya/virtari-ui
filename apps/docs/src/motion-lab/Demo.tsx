import type { ReactNode } from "react";

/** One live prototype: what moves, how to trigger it, and the tokens behind it. */
export function Demo({ title, hint, spec, wide, children }: {
  title: string;
  /** What to do, e.g. "Press, hold and drag". */
  hint: string;
  /** The motion in plain numbers, e.g. "press spring, 590 ms, scale 0.96". */
  spec: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="lab-demo" data-wide={wide || undefined}>
      <div className="lab-stage">{children}</div>
      <div className="lab-caption">
        <h3>{title}</h3>
        <p>{hint}</p>
        <p className="lab-spec">{spec}</p>
      </div>
    </article>
  );
}
