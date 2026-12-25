import { useMemo, type ReactNode, type Ref } from "react";
import { View, type AccessibilityActionEvent, type AccessibilityActionInfo, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconX from "@tabler/icons-react-native/IconX";
import { CONTROL_ICON, ContentStyleContext, ControlGlass, GlassInk, useFieldControl, useGlassTheme, useReducedMotion, type FieldControlProps } from "@virtari-packages/native-core";
import type { MenuTrack } from "@virtari-packages/native-dropdown-menu";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, SpinnerRing, useFieldGlass, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { SELECT_SIZES, selectFrame, type SelectAppearance, type SelectSize } from "./Select.tokens";

export interface SelectTriggerLook extends FieldControlProps {
  /** Same ramp as Button and Input. */
  size?: SelectSize;
  appearance?: SelectAppearance;
  /** Shows a spinner in place of the chevron and is announced as busy. */
  loading?: boolean;
  /** Adds a button that empties the selection. */
  clearable?: boolean;
  clearLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Styles the box around the field, for its width and margins. */
  ref?: Ref<ViewRef>;
}

export interface TriggerFrameProps extends SelectTriggerLook, Omit<PressableProps, keyof SelectTriggerLook | "children" | "style"> {
  open: boolean;
  /** The chosen words, spoken as the value. */
  valueText: string;
  filled: boolean;
  onOpen: () => void;
  onClear: () => void;
  track: MenuTrack | null;
  triggerRef: { current: ViewRef | null };
  /** Drawn beside the pressable, because a button inside a button cannot be reached with a screen reader. */
  accessibilityActions?: AccessibilityActionInfo[];
  onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
  children: ReactNode;
}

/** The field that opens a list. Shared by Select and Combobox. */
export function TriggerFrame({
  size = "md", appearance = "soft", loading = false, clearable = false, clearLabel = "Clear selection", invalid, required, disabled, readOnly,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, open, valueText, filled, onOpen, onClear, track, triggerRef, style, children, ref, onPress, ...props
}: TriggerFrameProps) {
  const reduced = useReducedMotion();
  const control = useFieldControl({ invalid, required, disabled, readOnly, accessibilityLabel, accessibilityLabelledBy, accessibilityHint });
  const glass = useFieldGlass(control.disabled) && appearance !== "ghost";
  const theme = useGlassTheme(glass);
  const metrics = SELECT_SIZES[size];
  const padding = theme.space[metrics.padding];
  const clears = clearable && filled && !control.disabled && !control.readOnly;
  const clearSide = Math.min(28, theme.size[size] - 6);
  const turn = useDerivedValue(() => springTo(open ? 180 : 0, "slide", reduced));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  const ink = control.disabled ? theme.color.textDisabled : filled ? theme.color.text : theme.color.textPlaceholder;
  const content = useMemo(() => ({ color: ink, iconSize: CONTROL_ICON[metrics.text as keyof typeof CONTROL_ICON], ownsIcons: true, text: theme.type(metrics.text, "normal", "snug") }), [ink, metrics, theme]);

  const field = (
    <Pressable
      {...props}
      {...control.accessibilityProps}
      accessibilityRole="combobox"
      accessibilityState={{ expanded: open, busy: loading, disabled: control.disabled }}
      // Without a name the words inside are read as they are, and a value would repeat them.
      accessibilityValue={control.accessibilityProps.accessibilityLabel ? { text: valueText } : undefined}
      aria-invalid={control.invalid || undefined}
      ref={mergeRefs(triggerRef, ref)}
      disabled={control.disabled}
      scale="wide"
      ring={control.invalid ? theme.color.ringError : undefined}
      radius={theme.radius.input}
      under={glass ? <ControlGlass radius={Math.min(theme.radius.input, theme.size[size] / 2)} /> : null}
      onPress={(event) => {
        onPress?.(event);
        if (!control.readOnly && !track?.sliding.current) onOpen();
      }}
      style={(state) => [
        {
          flexDirection: "row", alignItems: "center", gap: theme.spacing.gapIcon, minHeight: theme.size[size],
          paddingStart: padding, paddingEnd: padding, paddingVertical: theme.space[0.5],
        },
        selectFrame(theme, appearance, {
          focused: open, pressed: state.pressed, hovered: state.hovered, disabled: control.disabled, readOnly: control.readOnly, status: control.invalid ? "error" : undefined, glass,
        }),
      ]}
    >
      <ContentStyleContext.Provider value={content}>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: theme.spacing.gapIcon, marginEnd: clears ? clearSide : 0 }}>{children}</View>
      </ContentStyleContext.Provider>
      {loading
        ? <SpinnerRing size={metrics.icon} color={theme.color.iconMuted} />
        : <Animated.View style={chevron}><Icon icon={IconChevronDown} size={metrics.icon} color={control.disabled ? "disabled" : "muted"} /></Animated.View>}
    </Pressable>
  );
  return (
    <GlassInk on={glass}>
    <View style={style}>
      {track && !control.disabled && !control.readOnly ? <GestureDetector gesture={track.hold} touchAction="manipulation">{field}</GestureDetector> : field}
      {clears ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          scale="icon"
          radius={theme.radius.full}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
          onPress={onClear}
          style={(state) => ({
            position: "absolute", top: (theme.size[size] - clearSide) / 2, end: padding + metrics.icon + theme.space[1], width: clearSide, height: clearSide,
            alignItems: "center", justifyContent: "center", backgroundColor: state.pressed ? theme.palette.neutral.a4 : "transparent",
          })}
        >
          <Icon icon={IconX} size={metrics.icon - 2} color="muted" />
        </Pressable>
      ) : null}
    </View>
    </GlassInk>
  );
}
