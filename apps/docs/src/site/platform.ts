import { useEffect, useState } from "react";
import { NATIVE_DOCS } from "virtual:native-docs";

export type Platform = "react" | "react-native";
export const isPlatform = (value: unknown): value is Platform => value === "react" || value === "react-native";

type NativeProp = { name: string; type: string; required: boolean; default: string | null; description: string };
/** The React Native side of a page. `scripts/native-docs.mjs` reads it from the native packages. */
export type NativeDoc = {
  id: string; item: string | null; importPath: string; description: string;
  guidance: string[]; pitfalls: string[]; related: string[];
  examples: { title: string; description: string | null; code: string }[];
  components: { name: string; description: string; props: NativeProp[]; inherits: string[] }[];
  functions: string[];
};

/** Components that only React Native has. */
export const NATIVE_ONLY: ReadonlySet<string> = new Set(["sheet", "editor-toolbar"]);
/** Where a reader of React Native goes from a page that only React has. */
export const NATIVE_INSTEAD: Record<string, string> = {
  "yoopta-editor": "editor", "data-table-users": "data-table", "data-table-products": "data-table", "data-table-orders": "data-table",
};

export const hasNative = (page: string) => Object.hasOwn(NATIVE_DOCS, page);

export function preloadNative(page: string) {
  if (hasNative(page)) void NATIVE_DOCS[page]().catch(() => {});
}

/** The React Native side of a page while it is asked for: null until it has loaded. */
export function useNativeDoc(page: string, wanted: boolean) {
  const [doc, setDoc] = useState<NativeDoc | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    if (!wanted || !hasNative(page)) return;
    let current = true;
    NATIVE_DOCS[page]().then(module => { if (current) setDoc(module.default); }, (reason: Error) => { if (current) setError(reason); });
    return () => { current = false; };
  }, [page, wanted]);
  if (error) throw error;
  return wanted && doc?.id === page ? doc : null;
}
