import { useEffect, useState } from "react";

type Draw = (source: string, block: boolean) => string;

let draw: Draw | null = null;
const load = () =>
  import("katex").then(({ default: katex }) => {
    // MathML is drawn by the browser itself: no stylesheet and no fonts.
    draw = (source, block) =>
      katex.renderToString(source, {
        displayMode: block,
        maxSize: 20,
        output: "mathml",
        trust: false,
      });
    return draw;
  });

const drawn = (source: string, block: boolean) => {
  try {
    return draw?.(source, block) ?? null;
  } catch {
    // Not LaTeX, or not finished yet: its source is shown.
    return null;
  }
};

/** A formula, set as mathematics. Until that has loaded, and when it cannot be read, its source. */
export function Formula({ source, block }: { source: string; block: boolean }) {
  const [, setReady] = useState(draw !== null);

  useEffect(() => {
    let here = true;

    if (!draw) {
      load().then(
        () => here && setReady(true),
        () => undefined,
      );
    }
    return () => {
      here = false;
    };
  }, []);

  const html = drawn(source, block);

  return html ? (
    <span dir="ltr" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <code className="vds-editor-block-math-source" dir="ltr">
      {source}
    </code>
  );
}
