import { useSite } from "../../site/useSite";
import { LETTERING } from "./lettering";
import { SymbolPaths } from "./Logo";

/**
 * The name of this site: the Virtari mark, unchanged, with its own lettering beside it. In Persian and Arabic the mark
 * stands on the right and the words run to its left. Decorative: the link around it carries the accessible name.
 */
export function SiteLogo({ size = "md", script }: { size?: "md" | "lg"; script?: keyof typeof LETTERING }) {
  const { fa } = useSite();
  const { width, top, height, mark, name, kind } = LETTERING[script ?? (fa ? "fa" : "en")];
  return (
    <svg className="brand" data-size={size} viewBox={`0 ${top} ${width} ${height}`} style={{ aspectRatio: `${width} / ${height}` }} fill="currentColor" aria-hidden="true" focusable="false">
      <g transform={`translate(${mark} 0)`}><g className="brand-mark"><SymbolPaths /></g></g>
      <path className="brand-name" transform={`translate(${name.x} ${name.y})`} d={name.d} />
      <path className="brand-kind" transform={`translate(${kind.x} ${kind.y})`} d={kind.d} />
    </svg>
  );
}
