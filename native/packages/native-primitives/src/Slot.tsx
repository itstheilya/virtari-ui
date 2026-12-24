import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode, type Ref } from "react";
import { composeHandlers, mergeRefs } from "@virtari-packages/native-utils";

type Props = Record<string, unknown> & { ref?: Ref<unknown>; style?: unknown };

/** Puts a component's behaviour on its only child. Handlers run child first, styles merge, and the child's own props win. */
export function Slot({ children, ...props }: Props & { children?: ReactNode }) {
  const child = Children.only(children) as ReactElement<Props>;
  if (!isValidElement(child)) return null;
  const merged: Props = { ...props };
  for (const [name, own] of Object.entries(child.props)) {
    const ours = props[name];
    if (/^on[A-Z]/.test(name) && typeof ours === "function" && typeof own === "function") merged[name] = composeHandlers(own as (e: unknown) => void, ours as (e: unknown) => void);
    else if (name === "style" && ours) {
      merged.style = typeof ours === "function" || typeof own === "function"
        ? (state: unknown) => [typeof ours === "function" ? ours(state) : ours, typeof own === "function" ? own(state) : own]
        : [ours, own];
    } else if (own !== undefined) merged[name] = own;
  }
  if (props.ref || child.props.ref) merged.ref = mergeRefs(props.ref, child.props.ref);
  return cloneElement(child, merged);
}
