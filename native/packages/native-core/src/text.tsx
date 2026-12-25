import { Children, Fragment, createContext, isValidElement, useContext, type ReactNode, type Ref } from "react";
import { I18nManager, Platform, Text as RNText, type StyleProp, type TextProps, type TextStyle } from "react-native";
import type { TextRef } from "@virtari-packages/native-utils";
import type { TextSize } from "@virtari-packages/native-tokens";
import { useDirection, useTheme } from "./theme";

/**
 * React Native text does not inherit from views, so a component publishes the
 * style its label and icons take. `BaseText` and `Icon` read it.
 */
export interface ContentStyle {
  color?: string;
  text?: StyleProp<TextStyle>;
  iconSize?: number;
  /** The component sizes its icons to fit its text: `iconSize` wins over an `Icon`'s own size. */
  ownsIcons?: boolean;
}
/** The size of an icon beside text, by the size of that text. The same steps as `--vds-icon-beside-*` on the web. */
export const ICON_BESIDE: Record<TextSize, number> = { xs: 16, sm: 20, base: 22, lg: 24, xl: 28, "2xl": 32, "3xl": 36, "4xl": 44, "5xl": 56, "6xl": 68 };
export const ContentStyleContext = createContext<ContentStyle>({});
export const useContentStyle = () => useContext(ContentStyleContext);

export interface BaseTextProps extends TextProps {
  ref?: Ref<TextRef>;
}

/** Text in the theme's typeface that takes the surrounding component's color and size. */
export function BaseText({ style, ...props }: BaseTextProps) {
  const theme = useTheme();
  const { color, text } = useContentStyle();
  // Text picks its side from its own letters, so the layout's side is spelled out. A right-to-left app swaps the two by itself.
  const left = (useDirection() === "ltr") !== (Platform.OS !== "web" && I18nManager.isRTL);
  return <RNText {...props} style={[theme.type("base"), { color: color ?? theme.color.text, textAlign: left ? "left" : "right" }, text, style]} />;
}

/** Wraps loose strings and numbers in `BaseText` and leaves elements alone, so `<Button>Save</Button>` works. */
export function controlText(children: ReactNode, props?: Omit<BaseTextProps, "children">): ReactNode {
  const result: ReactNode[] = [];
  let text = "";
  const flush = () => {
    if (text.trim()) result.push(<BaseText key={`text-${result.length}`} {...props}>{text}</BaseText>);
    text = "";
  };
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") { text += child; return; }
    if (child == null || typeof child === "boolean") return;
    flush();
    result.push(isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? <Fragment key={child.key ?? `part-${result.length}`}>{controlText(child.props.children, props)}</Fragment>
      : isValidElement(child) && child.key == null ? <Fragment key={`part-${result.length}`}>{child}</Fragment> : child);
  });
  flush();
  return result;
}

/** The words inside children, for an accessibility label. */
export function readableText(children: ReactNode): string {
  let text = "";
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") text += child;
    else if (isValidElement<{ children?: ReactNode }>(child)) text += ` ${readableText(child.props.children)}`;
  });
  return text.replace(/\s+/g, " ").trim();
}
