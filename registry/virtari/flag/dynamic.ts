import "./Flag.css";
// The `<Flag code>` component without the named `FlagXx` exports. A bundler
// that cannot tell that the named flags are unused would otherwise put every
// flag into the first bundle of a page that only needs `<Flag code>`.
export { Flag } from "./Flag";
export type { FlagProps, FlagCoreProps, FlagSize } from "./Flag";

export { countryCodes, hasFlag } from "./generated/codes";
export type { CountryCode } from "./generated/codes";

export { flagManifest } from "./generated/manifest";
