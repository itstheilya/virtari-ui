import { cloneElement, isValidElement, type ReactNode } from "react";

/** Puts an icon before or after the text. With `asChild` both go inside the element that is rendered. */
export function withSections(name: string, children: ReactNode, asChild: boolean, left: ReactNode, right: ReactNode): ReactNode {
  const content = (text: ReactNode) => (
    <>
      {left != null && <span className={`${name}-section`} data-side="left">{left}</span>}
      <span className={`${name}-label`}>{text}</span>
      {right != null && <span className={`${name}-section`} data-side="right">{right}</span>}
    </>
  );
  return asChild && isValidElement<{ children?: ReactNode }>(children)
    ? cloneElement(children, undefined, content(children.props.children))
    : content(children);
}
