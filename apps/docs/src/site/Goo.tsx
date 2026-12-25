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
  const [box, setBox] = useState<CSSProperties>();
  useLayoutEffect(() => {
    const place = () => {
      const item = row.current?.querySelector<HTMLElement>("[aria-pressed='true']");
      if (item) setBox({ "--goo-x": `${item.offsetLeft}px`, "--goo-y": `${item.offsetTop}px`, "--goo-w": `${item.offsetWidth}px`, "--goo-h": `${item.offsetHeight}px` } as CSSProperties);
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(row.current!);
    return () => watch.disconnect();
  }, [value, options]);
  return (
    <div ref={row} className="goo-pick" role="group" aria-label={label} style={box} data-placed={box ? "" : undefined}>
      <span className="goo-under" aria-hidden="true"><i /><i /></span>
      {options.map(option => (
        <Button key={option.id} variant="ghost" color="contrast" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>{option.label}</Button>
      ))}
    </div>
  );
}
