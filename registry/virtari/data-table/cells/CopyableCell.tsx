import type { ReactNode } from "react";
import { CopyButton } from "../../copy-button";
import { bidiText } from "../../../lib/utils/bidiText";
import { cn } from "../../../lib/utils/cn";

export interface CopyableCellProps {
  children: ReactNode;
  /** Override the text copied to clipboard; defaults to stringifying children. */
  copyText?: string;
  /** Duration of the "Copied" feedback in ms. */
  feedbackMs?: number;
  className?: string;
}

function extractText(node: ReactNode): string {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (typeof node === "object" && "props" in (node as object)) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return extractText(props?.children);
  }
  return "";
}

/** Cell content with a copy button that shows on hover, on focus and on touch screens. */
export function CopyableCell({
  children,
  copyText,
  feedbackMs = 1200,
  className,
}: CopyableCellProps) {
  return (
    <span className={cn("vds-data-table-copyable-cell", className)}>
      <span dir="auto" className="vds-data-table-copyable-cell-content vds-bidi">{bidiText(children)}</span>
      <CopyButton
        text={copyText ?? extractText(children)}
        copyButtonSize="2xs"
        feedbackMs={feedbackMs}
        className="vds-data-table-copyable-cell-button"
      />
    </span>
  );
}
