import { bidiText } from "../../lib/utils/bidiText";
import { cloneElement, isValidElement, type ReactNode } from "react";

/** Keeps the text direction inside the aligned host, with optional icon slots. */
export function withSections(name: string, children: ReactNode, asChild: boolean, left: ReactNode, right: ReactNode, blockLabel = false, dir = "auto"): ReactNode {
  const content = (text: ReactNode, Label: "span" | "div" = blockLabel ? "div" : "span", textDir = dir) => (
    <>
      {left != null && <span className={`${name}-section`} data-side="left">{left}</span>}
      <Label dir={textDir} className={`${name}-label vds-bidi`}>{bidiText(text)}</Label>
      {right != null && <span className={`${name}-section`} data-side="right">{right}</span>}
    </>
  );
  if (asChild && isValidElement<{ children?: ReactNode; dir?: string }>(children)) {
    if (children.props.children == null && left == null && right == null) return children;
    const labelTag = children.type === "div" && left == null && right == null ? "div" : "span";
    return cloneElement(children, undefined, content(children.props.children, labelTag, children.props.dir ?? dir));
  }
  return content(children);
}
