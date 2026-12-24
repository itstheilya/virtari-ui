import { Children, Fragment, cloneElement, isValidElement, useMemo, type ReactElement, type ReactNode, type Ref } from "react";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { ButtonGroupContext, type ButtonColor, type ButtonProps, type ButtonSize, type ButtonVariant } from "@virtari-packages/native-button";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { composeHandlers, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { GROUP_GAPS, GROUP_PRESS_SCALE, SEAM } from "./ButtonGroup.tokens";

export interface ButtonGroupProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  /** These four are defaults for the buttons inside. A button's own props win. */
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Joins the buttons into one bar that presses as one body. The buttons must be its direct children. */
  attached?: boolean;
  /** Buttons share the full width equally. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Actions that belong together. Name it with `accessibilityLabel` when the buttons alone do not say what for. */
export function ButtonGroup({ color, variant, size, disabled, orientation = "horizontal", attached = false, fullWidth = false, style, children, ref, ...props }: ButtonGroupProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const context = useMemo(() => ({ color, variant, size, disabled, attached }), [color, variant, size, disabled, attached]);
  const vertical = orientation === "vertical";
  const give = useSharedValue(1);
  const pressing = useAnimatedStyle(() => ({ transform: [{ scale: give.value }] }));

  const items = flatten(children);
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
    const placed: StyleProp<ViewStyle> = [corners, { flexShrink: 1 }, fullWidth && !vertical ? { flexGrow: 1, flexBasis: 0 } : null];
    return cloneElement(child, {
      // A focused button rises above its neighbour, so its ring is whole.
      style: (state) => [placed, state.focusVisible ? { zIndex: 1 } : null, typeof own === "function" ? own(state) : own],
      ...(attached ? {
        onPressIn: composeHandlers(child.props.onPressIn, () => { give.value = springTo(reduced ? 1 : GROUP_PRESS_SCALE, "quick", reduced); }),
        onPressOut: composeHandlers(child.props.onPressOut, () => { give.value = springTo(1, "press", reduced); }),
      } : null),
    });
  });

  return (
    <ButtonGroupContext.Provider value={context}>
      <Animated.View
        {...props}
        ref={ref}
        role="group"
        style={[
          { flexDirection: vertical ? "column" : "row", alignSelf: fullWidth ? "stretch" : "flex-start", alignItems: "stretch", maxWidth: "100%" },
          attached ? null : { gap: theme.space[GROUP_GAPS[size ?? "md"]], flexWrap: vertical || fullWidth ? "nowrap" : "wrap" },
          style,
          attached ? pressing : null,
        ]}
      >
        {buttons}
      </Animated.View>
    </ButtonGroupContext.Provider>
  );
}

function flatten(children: ReactNode): Array<ReactElement<ButtonProps>> {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ButtonProps>(child)) return [];
    if (child.type !== Fragment) return [child];
    return flatten(child.props.children as ReactNode).map((inner) => cloneElement(inner, { key: `${child.key}${inner.key}` }));
  });
}
