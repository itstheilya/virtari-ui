import { cn } from "@virtari-packages/utils";
import {
  useEffect,
  useSyncExternalStore,
  type CSSProperties,
  type ComponentType,
  type SVGProps,
} from "react";
import { flagManifest } from "./generated/manifest";
import { hasFlag, type CountryCode } from "./generated/codes";

export type FlagSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | number;

/**
 * Props accepted by every generated `FlagXx` component (and by `<Flag code>`).
 * We intentionally omit the `ref` handling here — flags are render-only SVGs;
 * consumers who need a ref can drop down to the named import.
 */
export interface FlagCoreProps extends Omit<SVGProps<SVGSVGElement>, "title"> {
  /** Size preset — shares ramp with Input/Button/etc. Pass a number for a raw inline-size. */
  size?: FlagSize;
  /** `true` → subtle 2px corner · `"full"` → circular · `false` → hard corners. Default `true`. */
  rounded?: boolean | "full";
  /** Renders an accessible `<title>` inside the SVG. Without it, the flag is aria-hidden. */
  title?: string;
}

export interface FlagProps extends FlagCoreProps {
  /** ISO 3166-1 alpha-2 code (plus supported sub-regions like `gb-eng`). */
  code: CountryCode;
  /** Optional fallback node while the flag chunk is loading. Defaults to an invisible placeholder of the same aspect ratio. */
  fallback?: React.ReactNode;
}

const loaded = new Map<CountryCode, ComponentType<FlagCoreProps>>();
const loading = new Set<CountryCode>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/* A list of countries loads hundreds of flags at once. Drawing after each one
   would hold the page for seconds, so flags that arrive together show together. */
const TOGETHER_MS = 32;
let announcing = false;
function announce() {
  if (announcing) return;
  announcing = true;
  setTimeout(() => {
    announcing = false;
    for (const listener of listeners) listener();
  }, TOGETHER_MS);
}

function load(code: CountryCode) {
  if (loaded.has(code) || loading.has(code)) return;
  loading.add(code);
  flagManifest[code]()
    .then((module) => {
      loaded.set(code, module.default);
    })
    // A failed chunk request keeps the placeholder. A later mount retries.
    .catch(() => {})
    .finally(() => {
      loading.delete(code);
      announce();
    });
}

const noFlagOnServer = () => null;

/**
 * Dynamic flag component. Lazy-loads the per-country SVG chunk via the generated
 * manifest, so only flags actually rendered end up in the bundle.
 *
 * For maximum tree-shaking in routes where the flag is known at build time,
 * prefer the named import (e.g. `import { FlagIr } from "@virtari-packages/react-flag"`).
 */
export function Flag({ code, fallback, style, ...rest }: FlagProps) {
  // Runtime data can carry a code the collection does not include.
  const known = hasFlag(code);
  // The server and the hydration pass always render the placeholder, so the
  // markup is the same with renderToString and with streaming. React.lazy would
  // suspend, which renderToString cannot render.
  const Component = useSyncExternalStore(
    subscribe,
    () => (known ? loaded.get(code) ?? null : null),
    noFlagOnServer,
  );

  useEffect(() => {
    if (known) load(code);
  }, [code, known]);

  if (Component) return <Component style={style} {...rest} />;

  const placeholderStyle: CSSProperties = {
    display: "inline-block",
    aspectRatio: "4 / 3",
    ...style,
  };
  return fallback ?? <span aria-hidden className={cn("vds-flag-placeholder")} style={placeholderStyle} />;
}
