declare module "virtual:native-docs" {
  export const NATIVE_DOCS: Record<string, () => Promise<{ default: import("./site/platform").NativeDoc }>>;
}
