import { Children, Fragment, cloneElement, createElement, isValidElement, type ReactNode, type Ref } from "react";

/** Unwrap a lone implicit isolate, optionally putting it in the cutting label. */
export function bidiText(children: ReactNode, className?: string, dir = "auto"): ReactNode {
  const [child, ...rest] = Children.toArray(children);
  if (rest.length || !isValidElement<{ children?: ReactNode; dir?: string; ref?: Ref<HTMLElement> }>(child)) return children;
  const { children: content, ...props } = child.props;
  let text: ReactNode;
  if (child.type === Fragment) {
    const inner = bidiText(content);
    if (inner === content) return children;
    text = cloneElement(child, undefined, inner);
  } else if (child.type === "bdi" && props.dir === undefined) {
    // React 18 stores refs on the element, React 19 in props.
    const ref = props.ref ?? Object.getOwnPropertyDescriptor(child, "ref")?.value;
    text = Object.keys(props).length || ref ? createElement("span", { ...props, ref, key: child.key }, content) : content;
  } else return children;
  return className ? createElement("span", { className, dir }, text) : text;
}
