import { useId, type CSSProperties } from "react";

/**
 * The name of this site: its own mark with "Virtari Design System" beside it.
 * Virtari itself is another product with another mark, so the two words after it are never left out.
 * The name is the same in every language and is always written left to right.
 */
export function SiteLogo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="brand" data-size={size} dir="ltr" lang="en">
      <DropMark />
      <span className="brand-name"><b>Virtari</b> <span>Design System</span></span>
    </span>
  );
}

/** A soft V poured in one stroke, and the drop that leaps off its end. The same shapes are in public/brand/design-system-mark.svg. */
function DropMark() {
  const goo = useId();
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <filter id={goo} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="3" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
      </filter>
      <g style={{ "--goo": `url("#${goo}")` } as CSSProperties}>
        <path className="brand-stem" pathLength={1} d="M13.5 14.5C16.5 34 22.5 51 32 51C39.5 51 44 43.5 47 34.5" />
        <circle className="brand-drop" cx="50.5" cy="13.5" r="8.2" />
      </g>
    </svg>
  );
}
