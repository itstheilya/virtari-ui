import { useMemo, useRef, useState, type Ref } from "react";
import { View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { Surface, useFieldControl, useTheme, useCorner, CornerInside, type FieldControlProps } from "@virtari-packages/native-core";
import { useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { GradientEditor } from "./GradientEditor";
import { Segments } from "./Segments";
import { SolidEditor } from "./SolidEditor";
import { Swatches } from "./Swatches";
import { PICKER } from "./ColorPicker.tokens";
import { convertValueType, getActiveColor, normalizeColorPickerValue, serializeColorPickerValue, updateActiveColor } from "./color-utils";
import { defaultLabels, type ColorPickerLabels } from "./labels";
import type { ColorPickerChangeDetail, ColorPickerFormat, ColorPickerSwatch, ColorPickerType, ColorPickerValue, RgbaColor } from "./types";

export type ColorPickerMode = "solid" | "gradient" | "both";
/** `card` is a panel, `flat` has no surface of its own, `floating` is an overlay. */
export type ColorPickerAppearance = "card" | "flat" | "floating";

const TYPES: Record<ColorPickerMode, readonly ColorPickerType[]> = {
  solid: ["solid"],
  gradient: ["linear", "radial"],
  both: ["solid", "linear", "radial"],
};
const FORMATS: readonly ColorPickerFormat[] = ["hex", "rgb", "hsl", "hsb", "oklch"];
const NO_SWATCHES: readonly ColorPickerSwatch[] = [];

export interface ColorPickerProps extends Omit<ViewProps, "ref" | "role" | "children" | "style">, Pick<FieldControlProps, "disabled" | "readOnly"> {
  /** Hex, `rgb()`, `hsl()`, `oklch()`, a linear or radial gradient, or a `ColorPickerValue`. */
  value?: string | ColorPickerValue;
  defaultValue?: string | ColorPickerValue;
  /** Runs for every move of a finger. */
  onValueChange?: (cssValue: string, detail: ColorPickerChangeDetail) => void;
  /** Runs when a finger lets go, and after a press or an edit. Save or rebuild a theme here. */
  onValueCommit?: (cssValue: string, detail: ColorPickerChangeDetail) => void;
  format?: ColorPickerFormat;
  defaultFormat?: ColorPickerFormat;
  onFormatChange?: (format: ColorPickerFormat) => void;
  /** Formats to offer. One hides the switch. */
  formats?: readonly ColorPickerFormat[];
  mode?: ColorPickerMode;
  /** Narrows `mode` further. */
  allowedTypes?: readonly ColorPickerType[];
  allowAlpha?: boolean;
  swatches?: readonly ColorPickerSwatch[];
  appearance?: ColorPickerAppearance;
  labels?: Partial<ColorPickerLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export function ColorPicker({
  value, defaultValue, onValueChange, onValueCommit, format, defaultFormat = "hsl", onFormatChange, formats = FORMATS,
  mode = "both", allowedTypes, allowAlpha = true, swatches = NO_SWATCHES, appearance = "card", labels: ownLabels,
  disabled: ownDisabled, readOnly: ownReadOnly, accessibilityLabel, style, ref, ...props
}: ColorPickerProps) {
  const theme = useTheme();
  const { disabled, readOnly, accessibilityProps } = useFieldControl({ disabled: ownDisabled, readOnly: ownReadOnly, accessibilityLabel });
  const labels = useMemo(() => ({ ...defaultLabels, ...ownLabels }), [ownLabels]);

  // A parent that hands back our own string must not get new stop ids, or a pin would be replaced under the finger.
  const emitted = useRef<{ css: string; value: ColorPickerValue } | null>(null);
  const given = useMemo(() => {
    if (value === undefined) return undefined;
    return typeof value === "string" && emitted.current?.css === value ? emitted.current.value : normalizeColorPickerValue(value);
  }, [value]);
  const [own, setOwn] = useState(() => normalizeColorPickerValue(defaultValue ?? (mode === "gradient" ? "linear-gradient(90deg, #d9d9d9 0%, #737373 100%)" : "#ffffff")));
  const current = given ?? own;
  const latest = useRef(current);
  latest.current = current;
  const [shownFormat, setFormat] = useControllableState<ColorPickerFormat>({ value: format, defaultValue: defaultFormat, onChange: onFormatChange });
  const [wantedStop, setWantedStop] = useState<string | null>(null);
  const activeStop = current.type === "solid" ? null : (current.stops.find((stop) => stop.id === wantedStop) ?? current.stops[0])?.id ?? null;
  const lastGradient = useRef<ColorPickerValue | null>(null);
  if (current.type !== "solid") lastGradient.current = current;

  const allowed = TYPES[mode].filter((type) => !allowedTypes?.length || allowedTypes.includes(type));
  const types = allowed.includes(current.type) ? allowed : [current.type, ...allowed];
  const locked = disabled || readOnly;

  const emit = (next: ColorPickerValue, stop: string | null, done: boolean) => {
    const cssValue = serializeColorPickerValue(next);
    const changed = cssValue !== serializeColorPickerValue(latest.current);
    const detail = { value: next, cssValue, activeColor: getActiveColor(next, stop), format: shownFormat };
    emitted.current = { css: cssValue, value: next };
    latest.current = next;
    if (stop !== wantedStop) setWantedStop(stop);
    if (given === undefined) setOwn(next);
    if (changed) onValueChange?.(cssValue, detail);
    if (done) onValueCommit?.(cssValue, detail);
  };
  const paint = (color: RgbaColor, done: boolean) => emit(updateActiveColor(latest.current, color, activeStop), activeStop, done);
  const changeType = (type: ColorPickerType) => {
    if (type === current.type) return;
    // Coming back from a solid color returns the gradient that was there.
    const source = current.type === "solid" && type !== "solid" && lastGradient.current ? lastGradient.current : current;
    const next = convertValueType(source, type, activeStop);
    emit(next, next.type === "solid" ? null : next.stops[0]?.id ?? null, true);
  };
  const color = getActiveColor(current, activeStop);

  const body = (
    <>
      {types.length > 1 ? (
        <Segments label={labels.type} value={current.type} disabled={locked} options={types.map((type) => ({ value: type, label: labels[type] }))} onChange={changeType} />
      ) : null}
      {current.type !== "solid" && activeStop ? (
        <GradientEditor
          value={current}
          activeId={activeStop}
          locked={locked}
          labels={labels}
          onSelect={setWantedStop}
          onChange={emit}
        />
      ) : null}
      <SolidEditor
        color={color}
        format={shownFormat}
        formats={formats}
        allowAlpha={allowAlpha}
        disabled={disabled}
        readOnly={readOnly}
        labels={labels}
        onFormatChange={setFormat}
        onChange={paint}
      />
      {swatches.length ? (
        <Swatches label={labels.swatches} swatches={swatches} color={color} allowAlpha={allowAlpha} disabled={locked} onPick={(next) => paint(next, true)} />
      ) : null}
    </>
  );
  const radius = useCorner(theme.radius.colorPicker);
  const shared = {
    ...props,
    ref,
    "aria-label": accessibilityProps.accessibilityLabel,
    accessibilityHint: accessibilityProps.accessibilityHint,
    style: [
      { width: "100%", maxWidth: PICKER.maxWidth, gap: theme.space[3] } as const,
      appearance === "flat" ? null : { padding: theme.space[4] },
      disabled ? { opacity: theme.opacity.disabled } : null,
      style,
    ],
  };
  return appearance === "flat"
    ? <View role="group" {...shared}>{body}</View>
    : <Surface role={appearance === "floating" ? "overlay" : "surface"} radius={radius} {...shared}><CornerInside outer={radius} gap={theme.space[4]}>{body}</CornerInside></Surface>;
}
