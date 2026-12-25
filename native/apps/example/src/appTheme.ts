import { createContext } from "react";

/** The example app's own theme, for the page about switching it. */
export const AppThemeContext = createContext<{ dark: boolean; setDark: (dark: boolean) => void }>({ dark: false, setDark: () => {} });
