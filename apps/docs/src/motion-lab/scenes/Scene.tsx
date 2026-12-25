import type { ReactNode } from "react";

/** One piece of a product: a short title, one line on what to try, and the piece itself. */
export function Scene({ title, hint, layout = "split", children }: {
  title: string;
  hint: string;
  /** `split` puts the text beside the piece on a wide screen, `flip` swaps the sides, `wide` stacks them. */
  layout?: "split" | "flip" | "wide";
  children: ReactNode;
}) {
  return (
    <section className="lab-scene" data-layout={layout}>
      <header className="lab-scene__text">
        <h2>{title}</h2>
        <p>{hint}</p>
      </header>
      <div className="lab-scene__stage">{children}</div>
    </section>
  );
}
