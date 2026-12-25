import { Suspense, lazy, useMemo, type ComponentType } from "react";
import { LoadSkiaWeb } from "react-native-skia/lib/module/web";

/** In a browser Skia is a WebAssembly file. The modules that use it may only load after it. */
export function SkiaReady({ load }: { load: () => Promise<{ default: ComponentType }> }) {
  const Page = useMemo(() => lazy(async () => {
    await LoadSkiaWeb({ locateFile: (file: string) => `/${file}` });
    return load();
  }), [load]);
  return <Suspense fallback={null}><Page /></Suspense>;
}
