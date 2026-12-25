import { Children, Fragment, cloneElement, isValidElement, useMemo, useRef, useState, type ReactElement, type ReactNode, type Ref } from "react";
import { useWindowDimensions, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { BUTTON_SIZES, ButtonGroupContext, useGroupMotion, type ButtonColor, type ButtonProps, type ButtonSize, type ButtonVariant } from "@virtari-packages/native-button";
import { ControlGlass, readableText, useControlGlass, useTheme, type Theme } from "@virtari-packages/native-core";
import { composeHandlers, mergeRefs, type ViewRef } from "@virtari-packages/native-utils";
import { GROUP_GAPS, GROUP_PRESS_SCALE, LETTER, SEAM, WIDE_SCRIPT_FROM } from "./ButtonGroup.tokens";

export interface ButtonGroupProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  /** These four are defaults for the buttons inside. A button's own props win. */
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Joins the buttons into one bar that presses as one body. The buttons must be its direct children. A row that does not fit becomes a column. */
  attached?: boolean;
  /** Buttons share the full width equally, and stack when their labels would not fit side by side. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Actions that belong together. Name it with `accessibilityLabel` when the buttons alone do not say what for. */
export function ButtonGroup({ color, variant, size, disabled, orientation = "horizontal", attached = false, fullWidth = false, style, children, onLayout, ref, ...props }: ButtonGroupProps) {
  const theme = useTheme();
  // The bar gives, swells, is pulled and swings back as one body: its buttons hand their presses to it.
  const host = useRef<ViewRef | null>(null);
  const hostRef = useMemo(() => mergeRefs(ref, host), [ref]);
  const motion = useGroupMotion(GROUP_PRESS_SCALE, host);
  const context = useMemo(() => ({ color, variant, size, disabled, attached, motion }), [color, variant, size, disabled, attached, motion]);
  const screen = useWindowDimensions();

  const items = flatten(children);
  // In liquid glass an attached bar is one piece of glass under its clear buttons, so no corner is rounded at a seam.
  const glass = useControlGlass() && attached && items.some((child) => ["outline", "soft"].includes(child.props.variant ?? variant ?? "solid"));
  const gap = attached ? 0 : theme.space[GROUP_GAPS[size ?? "md"]];
  const [room, setRoom] = useState(0);
  // Equal shares cannot be measured before they are given, so the labels are judged by their length.
  const cramped = fullWidth && room > 0
    && Math.max(...items.map((child) => labelWidth(theme, child, size, screen.fontScale)), 0) * items.length + gap * (items.length - 1) > room;
  // A bar that hugs its buttons shows only the room it was given, so it is judged by what was drawn, and tried again when the window changes.
  const widths = useRef<number[]>([]);
  const [spilledAt, setSpilledAt] = useState<string | null>(null);
  const windowKey = `${screen.width}|${screen.fontScale}|${items.length}`;
  const hugging = attached && !fullWidth && orientation === "horizontal";
  const judge = (width: number) => {
    const drawn = Array.from({ length: items.length }, (_, index) => widths.current[index]);
    if (!hugging || spilledAt === windowKey || !width || drawn.some((w) => w === undefined)) return;
    if (drawn.reduce<number>((sum, w) => sum + (w ?? 0), 0) > width + items.length) setSpilledAt(windowKey);
  };
  const vertical = orientation === "vertical" || cramped || (hugging && spilledAt === windowKey);

  const buttons = !attached && !fullWidth ? children : items.map((child, index) => {
    const first = index === 0, last = index === items.length - 1;
    const bordered = (child.props.variant ?? variant) === "outline";
    // Half a button at most, so a column in the pill mode keeps its text clear of the curve.
    const radius = Math.min(theme.radius.buttonGroup, theme.size[child.props.size ?? size ?? "md"] / 2);
    const corners: ViewStyle | null = !attached ? null : {
      borderRadius: radius,
      ...(first ? null : vertical ? { borderTopStartRadius: 0, borderTopEndRadius: 0 } : { borderTopStartRadius: 0, borderBottomStartRadius: 0 }),
      ...(last ? null : vertical ? { borderBottomStartRadius: 0, borderBottomEndRadius: 0 } : { borderTopEndRadius: 0, borderBottomEndRadius: 0 }),
      ...(first ? null : vertical ? { marginTop: bordered ? -1 : SEAM } : { marginStart: bordered ? -1 : SEAM }),
      overflow: "hidden",
    };
    const own = child.props.style;
    const placed: StyleProp<ViewStyle> = [corners, { flexShrink: hugging && !vertical ? 0 : 1 }, fullWidth && !vertical ? { flexGrow: 1, flexBasis: 0 } : null];
    return cloneElement(child, {
      ...(hugging ? {
        onLayout: composeHandlers(child.props.onLayout, (event: LayoutChangeEvent) => {
          if (vertical) return;
          widths.current[index] = event.nativeEvent.layout.width;
          judge(room);
        }),
      } : null),
      // A focused button rises above its neighbour, so its ring is whole.
      style: (state) => [placed, state.focusVisible ? { zIndex: 1 } : null, typeof own === "function" ? own(state) : own],
    });
  });

  return (
    <ButtonGroupContext.Provider value={context}>
      <Animated.View
        {...props}
        ref={hostRef}
        role="group"
        onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => {
          motion.measure(event.nativeEvent.layout.width, event.nativeEvent.layout.height);
          setRoom(event.nativeEvent.layout.width);
          judge(event.nativeEvent.layout.width);
        })}
        style={[
          { flexDirection: vertical ? "column" : "row", alignSelf: fullWidth ? "stretch" : "flex-start", alignItems: "stretch", maxWidth: "100%" },
          attached ? null : { gap, flexWrap: vertical || fullWidth ? "nowrap" : "wrap" },
          style,
          attached ? motion.body : null,
        ]}
      >
        {glass ? <ControlGlass radius={Math.min(theme.radius.buttonGroup, theme.size[size ?? "md"] / 2)} /> : null}
        {buttons}
      </Animated.View>
    </ButtonGroupContext.Provider>
  );
}

/** About how wide a button must be to show its label on one line. */
function labelWidth(theme: Theme, child: ReactElement<ButtonProps>, size: ButtonSize | undefined, fontScale: number): number {
  const own = child.props.size ?? size ?? "md";
  const metrics = BUTTON_SIZES[own];
  const words = readableText(child.props.children);
  if (!words) return theme.size[own];
  const letters = Array.from(words).reduce((sum, char) => sum + (char.codePointAt(0)! >= WIDE_SCRIPT_FROM ? 1 : LETTER), 0);
  const sections = [child.props.leftSection, child.props.rightSection].filter(Boolean).length * (metrics.icon + metrics.gap);
  return letters * theme.fontSize[metrics.text] * Math.max(1, fontScale) + sections + theme.space[metrics.padding] * 2 + 2;
}

function flatten(children: ReactNode): Array<ReactElement<ButtonProps>> {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ButtonProps>(child)) return [];
    if (child.type !== Fragment) return [child];
    return flatten(child.props.children as ReactNode).map((inner) => cloneElement(inner, { key: `${child.key}${inner.key}` }));
  });
}
