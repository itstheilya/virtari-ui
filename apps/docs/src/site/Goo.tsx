import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "@virtari-packages/react-button";

/** The one filter behind every liquid join on the page: shapes that come close flow into each other. */
export function GooFilter() {
  return (
    <svg className="goo-defs" aria-hidden="true" focusable="false">
      <filter id="site-goo" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="soft" />
        <feColorMatrix in="soft" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
      </filter>
    </svg>
  );
}

type Option = { id: string; label: ReactNode };
type GooPickProps = { options: Option[]; value: string; onChange: (id: string) => void; label: string };

/** A row of pills. The selected one is a drop that flows to the next choice, with a second drop following late. */
export function GooPick({ options, value, onChange, label }: GooPickProps) {
  const row = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState("");
  useLayoutEffect(() => {
    const place = () => {
      const item = row.current?.querySelector<HTMLElement>("[aria-pressed='true']");
      if (!item) return;
      const next = [item.offsetLeft, item.offsetTop, item.offsetWidth, item.offsetHeight].map(length => `${length}px`).join(" ");
      setBox(now => (now === next ? now : next));
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(row.current!);
    return () => watch.disconnect();
  }, [value, options]);
  const [x, y, w, h] = box.split(" ");
  return (
    <div ref={row} className="goo-pick" role="group" aria-label={label} style={box ? { "--goo-x": x, "--goo-y": y, "--goo-w": w, "--goo-h": h } as CSSProperties : undefined} data-placed={box ? "" : undefined}>
      <span className="goo-under" aria-hidden="true"><i /><i /></span>
      {options.map(option => (
        <Button key={option.id} variant="ghost" color="contrast" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</Button>
      ))}
    </div>
  );
}
