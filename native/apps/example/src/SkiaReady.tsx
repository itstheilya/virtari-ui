import { Suspense, lazy, useMemo, type ComponentType } from "react";

/** Skia is part of the app on a phone, so there is nothing to wait for. */
export function SkiaReady({ load }: { load: () => Promise<{ default: ComponentType }> }) {
  const Page = useMemo(() => lazy(load), [load]);
  return <Suspense fallback={null}><Page /></Suspense>;
}
