import { useWindowDimensions } from "react-native";

/** `compact` is a phone, or a narrow window beside another app. `medium` is a large phone on its side or a tablet held upright. `expanded` is a tablet on its side. */
export type WindowWidthClass = "compact" | "medium" | "expanded";

export interface WindowClass {
  width: number;
  height: number;
  size: WindowWidthClass;
  /** Too low for stacked bars and tall panels: a phone on its side, or a short split window. */
  short: boolean;
  /** The size of the reader's text, 1 for the system default. */
  fontScale: number;
}

/* The window classes of Material 3. They also part iPhone, iPad mini and iPad well. */
const MEDIUM = 600, EXPANDED = 840, SHORT = 480;

/**
 * The room the app has, not the device it runs on: the numbers change when a
 * tablet splits its screen, a foldable opens or a window is resized. A component
 * that sits inside a page should measure its own width instead.
 */
export function useWindowClass(): WindowClass {
  const { width, height, fontScale } = useWindowDimensions();
  return { width, height, fontScale, short: height < SHORT, size: width < MEDIUM ? "compact" : width < EXPANDED ? "medium" : "expanded" };
}
