import { createContext } from "react";

/** The documentation's own theme, for the page about switching it. */
export const SiteThemeContext = createContext<{ dark: boolean; setDark: (dark: boolean) => void }>({ dark: false, setDark: () => {} });
