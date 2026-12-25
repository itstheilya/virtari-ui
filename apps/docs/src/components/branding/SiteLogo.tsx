import { LogoMark } from "./Logo";

/**
 * The name of this site: the Virtari mark with "Virtari Design System" beside it.
 * Virtari itself is another product, so the two words after it are never left out.
 * The name is the same in every language and is always written left to right.
 */
export function SiteLogo({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="brand" data-size={size} dir="ltr" lang="en">
      <LogoMark className="brand-mark" />
      <span className="brand-name"><b>Virtari</b> <span>Design System</span></span>
    </span>
  );
}
