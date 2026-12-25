import type { ReactNode } from "react";
import type { IconComponent } from "@virtari-packages/native-icons";

interface ToolbarItemBase {
  /** Stable between renders. */
  key: string;
  /** Spoken name, and the tooltip on a pointer. */
  label: string;
  icon: IconComponent;
  disabled?: boolean;
}

/** A button that does one thing. With `selected` it is a toggle. */
export interface ToolbarAction extends ToolbarItemBase {
  type: "action";
  selected?: boolean;
  onPress: () => void;
}

/** A button that opens a panel above the tools. The keyboard stays up. */
export interface ToolbarMenu extends ToolbarItemBase {
  type: "menu";
  /** Shown as on, for example when the text has a color. */
  selected?: boolean;
  /** Drawn under the icon, for the current text or highlight color. */
  swatch?: string;
  panel: (close: () => void) => ReactNode;
}

export type ToolbarItem = ToolbarAction | ToolbarMenu;

/** Tools that belong together. A thin line separates two groups. */
export interface ToolbarGroup {
  key: string;
  /** Spoken name of the group, such as "Text style". */
  label?: string;
  items: ToolbarItem[];
}

/** One row in a list that opens while typing: a block after `/`, a person after `@`. */
export interface ToolbarSuggestion {
  key: string;
  label: string;
  description?: string;
  icon?: IconComponent;
  /** Drawn in place of the icon, for example an Avatar. */
  leading?: ReactNode;
}
