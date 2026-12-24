import type { ReactNode, Ref } from "react";
import { View, type DimensionValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { STACK_GAP, type LayoutGap } from "./Layout.tokens";
import { fillCell, listChildren } from "./children";

export type SidebarSide = "start" | "end";
export type SidebarGap = LayoutGap;

export interface SidebarProps extends Omit<ViewProps, "ref"> {
  /** Which side the first child sits on. */
  side?: SidebarSide;
  sideWidth?: DimensionValue;
  /** When the content would get narrower than this, the two stack. */
  contentMin?: DimensionValue;
  gap?: SidebarGap;
  /** The side first, then the content. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** A side column next to the content that stacks by itself on a narrow screen. */
export function Sidebar({ side = "start", sideWidth, contentMin = "60%", gap = "md", style, children, ...props }: SidebarProps) {
  const theme = useTheme();
  const list = listChildren(children);
  return (
    <View {...props} style={[{ flexDirection: side === "end" ? "row-reverse" : "row", flexWrap: "wrap", gap: theme.space[STACK_GAP[gap]] }, style]}>
      {list.map((child, index) => (
        <View
          key={child.key}
          style={index > 0 && index === list.length - 1
            ? { flexBasis: 0, flexGrow: 999, minWidth: contentMin }
            : index === 0 ? { flexBasis: sideWidth ?? theme.layout.sidebarWidth, flexGrow: 1, flexShrink: 1 } : null}
        >
          {fillCell(child)}
        </View>
      ))}
    </View>
  );
}
