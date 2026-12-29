import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";

export function bidiText(children: ReactNode): ReactNode {
  const [child, ...rest] = Children.toArray(children);
  if (rest.length || !isValidElement<React.HTMLAttributes<HTMLElement>>(child)) return children;
  if (child.type === Fragment) {
    const content = bidiText(child.props.children);
    return content === child.props.children ? children : cloneElement(child, undefined, content);
  }
  return child.type === "bdi" && child.props.dir === undefined
    ? cloneElement(child, { className: `${child.props.className ?? ""} vds-bidi-whole`.trim() })
    : children;
}
