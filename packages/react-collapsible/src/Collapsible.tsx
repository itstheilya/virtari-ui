import { cn, useComposedRefs } from "@virtari-packages/utils";
import type { ComponentRef, Ref } from "react";
import * as CollapsiblePrimitive from "@virtari-packages/primitives/collapsible";
import { useHeightHandoff } from "./useHeightHandoff";

/* ── Collapsible ── */
export const Collapsible = CollapsiblePrimitive.Root;

/* ── CollapsibleTrigger ── */
export const CollapsibleTrigger = CollapsiblePrimitive.Trigger;

/* ── CollapsibleContent ── */
export interface CollapsibleContentProps
  extends React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Content> {
  ref?: Ref<ComponentRef<typeof CollapsiblePrimitive.Content>>;
}

export function CollapsibleContent({ className, ref, ...props }: CollapsibleContentProps) {
  const composedRef = useComposedRefs(ref, useHeightHandoff<HTMLDivElement>());
  return (
    <CollapsiblePrimitive.Content
      ref={composedRef}
      className={cn("vds-collapsible-content", className)}
      {...props}
    />
  );
}
