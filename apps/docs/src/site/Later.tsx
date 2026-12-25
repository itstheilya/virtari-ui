import { Suspense, useRef, type ReactNode } from "react";
import { useNear } from "./useNear";

/** Holds the space of a heavy section, and loads it as the reader gets close. */
export function Later({ className, children }: { className: string; children: ReactNode }) {
  const space = useRef<HTMLDivElement>(null);
  const near = useNear(space, "1200px");
  return <div ref={space} className={className}>{near && <Suspense fallback={null}>{children}</Suspense>}</div>;
}
