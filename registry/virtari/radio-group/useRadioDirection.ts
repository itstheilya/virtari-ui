import { useRef, type Ref } from "react";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useDirection } from "../../lib/utils/useDirection";
import { useDirection as usePrimitiveDirection } from "../../lib/primitives/direction";

/** Read the parent because the headless root writes its own resolved dir. */
export function useRadioDirection(dir: "ltr" | "rtl" | undefined, ref: Ref<HTMLDivElement> | undefined) {
  const parentRef = useRef<Element | null>(null);
  const inheritedDirection = useDirection(parentRef);
  const direction = usePrimitiveDirection(dir, inheritedDirection);
  const composedRef = useComposedRefs(ref, node => { parentRef.current = node?.parentElement ?? null; });
  return { direction, composedRef };
}
