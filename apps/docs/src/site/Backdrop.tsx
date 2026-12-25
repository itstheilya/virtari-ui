import { Suspense, lazy } from "react";
import { useBrand } from "./brand";
import type { Wake } from "./liquid";

const Light = lazy(() => import("./Light").then(module => ({ default: module.Light })));

export type BackdropName = "hero" | "glass" | "wake";
export type BackdropProps = {
  name?: BackdropName;
  /** For `wake`: the numbers of the seam, read on every frame. */
  wake?: () => Partial<Wake>;
  /** One moving picture in view is enough, so only the one that matters moves. */
  moving?: boolean;
};

/** Fills its positioned parent with a Virtari shader. The stylesheet paints a still until the shader has loaded. */
export function Backdrop({ name = "glass", wake, moving = false }: BackdropProps) {
  /* Light in a gap needs a dark ground to shine on, whatever the page around it wears. */
  const dark = name === "wake" ? "dark" : undefined;
  const brand = useBrand();
  return <div className="backdrop" data-backdrop={name} data-theme={dark} style={dark && brand.dark} aria-hidden="true"><Suspense fallback={null}><Light name={name} wake={wake} moving={moving} /></Suspense></div>;
}
