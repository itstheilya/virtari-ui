import { bidiText } from "../../lib/utils/bidiText";
import { cloneElement, isValidElement, type ReactNode } from "react";

/** Keeps the text direction inside the aligned host, with optional icon slots. */
export function withSections(name: string, children: ReactNode, asChild: boolean, left: ReactNode, right: ReactNode, blockLabel = false): ReactNode {
  const content = (text: ReactNode, Label: "span" | "div" = blockLabel ? "div" : "span") => (
    <>
      {left != null && <span className={`${name}-section`} data-side="left">{left}</span>}
      <Label className={`${name}-label vds-bidi`}>{bidiText(text)}</Label>
      {right != null && <span className={`${name}-section`} data-side="right">{right}</span>}
    </>
  );
  if (asChild && isValidElement<{ children?: ReactNode }>(children)) {
    if (children.props.children == null && left == null && right == null) return children;
    const labelTag = children.type === "div" && left == null && right == null ? "div" : "span";
    return cloneElement(children, undefined, content(children.props.children, labelTag));
  }
  return content(children);
}
