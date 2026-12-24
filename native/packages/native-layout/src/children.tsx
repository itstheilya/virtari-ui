import { Children, Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { BaseText } from "@virtari-packages/native-core";

/** Children as a list with stable keys. Loose words become text, fragments are opened. */
export function listChildren(children: ReactNode): ReactElement[] {
  const list: ReactElement[] = [];
  let words = "";
  const flush = (key: string) => {
    if (words.trim()) list.push(<BaseText key={`text-${key}`}>{words}</BaseText>);
    words = "";
  };
  Children.toArray(children).forEach((child, index) => {
    if (typeof child === "string" || typeof child === "number") { words += child; return; }
    flush(String(index));
    if (!isValidElement<{ children?: ReactNode }>(child)) return;
    if (child.type === Fragment) list.push(...listChildren(child.props.children).map((item) => cloneElement(item, { key: `${child.key}${item.key}` })));
    else list.push(child);
  });
  flush("end");
  return list;
}

/** Leaves children as they are unless there are loose words to wrap. */
export function withText(children: ReactNode): ReactNode {
  let loose = false;
  Children.forEach(children, (child) => { if (typeof child === "string" || typeof child === "number") loose = true; });
  return loose ? listChildren(children) : children;
}

type Styled = { style?: StyleProp<ViewStyle> | ((state: unknown) => StyleProp<ViewStyle>) };

/** Makes a child as tall as its cell, the way a CSS grid item stretches. Its own style wins. */
export function fillCell(child: ReactElement): ReactElement {
  const own = (child.props as Styled).style;
  const style = typeof own === "function" ? (state: unknown) => [grow, own(state)] : own ? [grow, own] : grow;
  return cloneElement(child as ReactElement<Styled>, { style });
}
const grow: ViewStyle = { flexGrow: 1 };
