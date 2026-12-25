import { Children, cloneElement, createContext, isValidElement, useCallback, useContext, useMemo, useRef, useState, type ReactElement, type ReactNode, type Ref } from "react";
import { View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { ContentStyleContext, ControlGlass, GlassInk, useFieldControl, useGlassTheme } from "@virtari-packages/native-core";
import { useFailedCheckShake } from "@virtari-packages/native-fieldset";
import { Pressable, fieldFrameStyle, useFieldGlass } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import { INPUT_SIZES, inputFontSize, type InputSize } from "./Input.tokens";

export interface ShellState {
  size: InputSize;
  invalid: boolean;
  disabled: boolean;
  readOnly: boolean;
}
interface Shell {
  state: ShellState;
  /** The input reports what it resolved, so the frame around it shows the same state. */
  sync(state: ShellState): void;
  setFocused(focused: boolean): void;
  setFocus(focus: (() => void) | null): void;
}
export const ShellContext = createContext<Shell | null>(null);
export const useShell = () => useContext(ShellContext);

export interface InputShellProps extends Omit<ViewProps, "ref"> {
  /** Follows the input inside when not given. */
  size?: InputSize;
  /** Rows of text start at the top, for a textarea. */
  multiline?: boolean;
  frameStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** The frame of a text field. It holds one input and whatever sits beside it, and a press anywhere on it focuses the input. */
export function InputShell({ size, multiline = false, style, frameStyle, children, ref, ...props }: InputShellProps) {
  const field = useFieldControl({});
  // Null until the input inside has reported, so a field that mounts invalid is not taken for one that just failed.
  const [synced, setSynced] = useState<ShellState | null>(null);
  const [focused, setFocused] = useState(false);
  const focus = useRef<(() => void) | null>(null);
  const sync = useCallback((next: ShellState) => setSynced((now) => (
    now && now.size === next.size && now.invalid === next.invalid && now.disabled === next.disabled && now.readOnly === next.readOnly ? now : next
  )), []);
  const state = synced ?? { size: "md" as const, invalid: field.invalid, disabled: field.disabled, readOnly: field.readOnly };
  const shown = size ? { ...state, size } : state;
  const shell = useMemo<Shell>(() => ({
    state: shown, sync, setFocused, setFocus: (next) => { focus.current = next; },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [shown.size, shown.invalid, shown.disabled, shown.readOnly, sync]);
  const glass = useFieldGlass(shown.disabled);
  const theme = useGlassTheme(glass);
  const metrics = INPUT_SIZES[shown.size];
  const content = useMemo(() => ({
    color: shown.disabled ? theme.color.textDisabled : theme.color.textMuted,
    iconSize: metrics.icon,
    text: { ...theme.type(inputFontSize(theme, shown.size)) },
  }), [theme, shown.disabled, shown.size, metrics]);
  const shake = useFailedCheckShake(shown.invalid, synced !== null);
  // A field of several lines has its own corner, so a mode with capsule fields keeps it a box.
  const radius = multiline ? theme.radius.textarea : theme.radius.input;

  // An icon with no side takes the edge it was written on.
  const parts = Children.toArray(children);
  const placed = parts.map((child, index) => (
    isValidElement(child) && (child.type as { slot?: string }).slot === "icon" && (child.props as { side?: string }).side === undefined
      ? cloneElement(child as ReactElement<{ side?: "start" | "end" }>, { side: index === 0 ? "start" : "end" })
      : child
  ));

  return (
    <Animated.View {...props} ref={ref} style={[style, shake]}>
      <Pressable
        accessible={false}
        focusable={false}
        ring={false}
        disabled={shown.disabled}
        accessibilityState={undefined}
        onPress={() => focus.current?.()}
      >
        {/* The frame is its own view: the pressable clears outlines on the web, and this one is the focus ring. */}
        <View
          style={[
            { minHeight: theme.size[shown.size], flexDirection: "row", alignItems: multiline ? "flex-start" : "stretch", overflow: "hidden" },
            fieldFrameStyle(theme, { focused, disabled: shown.disabled, readOnly: shown.readOnly, status: shown.invalid ? "error" : undefined, radius, glass }),
            frameStyle,
          ]}
        >
          {glass ? <ControlGlass radius={multiline ? radius : Math.min(radius, theme.size[shown.size] / 2)} /> : null}
          <ShellContext.Provider value={shell}>
            <GlassInk on={glass}><ContentStyleContext.Provider value={content}>{placed}</ContentStyleContext.Provider></GlassInk>
          </ShellContext.Provider>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** Marks a component as an icon slot, so the shell can give it a side. */
export function iconSlot<T>(component: T): T {
  (component as { slot?: string }).slot = "icon";
  return component;
}

export function ShellSlot({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ alignItems: "center", justifyContent: "center", alignSelf: "stretch" }, style]}>{children}</View>;
}
