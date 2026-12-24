import { useState } from "react";
import { TextInput, View } from "react-native";
import { BaseText, useTheme } from "@virtari-packages/native-core";
import { FieldFrame } from "@virtari-packages/native-primitives";
import {
  clamp, hslaToRgba, hsvaToRgba, oklchaToRgba, parseColorString, rgbaToHexString, rgbaToHsla, rgbaToOklcha, round,
} from "./color-utils";
import type { ColorPickerLabels } from "./labels";
import type { ColorPickerFormat, HsvaColor, RgbaColor } from "./types";

interface Channel {
  key: string;
  label: string;
  value: number;
  max: number;
  digits?: number;
  unit?: string;
  set: (value: number) => RgbaColor | HsvaColor;
}

function channels(format: ColorPickerFormat, rgba: RgbaColor, hsva: HsvaColor, t: ColorPickerLabels): Channel[] {
  switch (format) {
    case "hex": return [];
    case "rgb": return ([["r", t.red], ["g", t.green], ["b", t.blue]] as const).map(([key, label]) => (
      { key, label, value: rgba[key], max: 255, set: (value) => ({ ...rgba, [key]: value }) }
    ));
    case "hsl": {
      const hsl = { ...rgbaToHsla(rgba), h: hsva.h };
      return [
        { key: "h", label: t.hue, value: hsl.h, max: 360, unit: "°", set: (h) => ({ ...hsva, h }) },
        { key: "s", label: t.saturation, value: hsl.s, max: 100, unit: "%", set: (s) => hslaToRgba({ ...hsl, s }) },
        { key: "l", label: t.lightness, value: hsl.l, max: 100, unit: "%", set: (l) => hslaToRgba({ ...hsl, l }) },
      ];
    }
    case "hsb": return [
      { key: "h", label: t.hue, value: hsva.h, max: 360, unit: "°", set: (h) => ({ ...hsva, h }) },
      { key: "s", label: t.saturation, value: hsva.s, max: 100, unit: "%", set: (s) => ({ ...hsva, s }) },
      { key: "v", label: t.brightness, value: hsva.v, max: 100, unit: "%", set: (v) => ({ ...hsva, v }) },
    ];
    case "oklch": {
      const lch = rgbaToOklcha(rgba);
      return [
        { key: "l", label: t.lightness, value: lch.l, max: 100, unit: "%", set: (l) => oklchaToRgba({ ...lch, l }) },
        { key: "c", label: t.chroma, value: lch.c, max: 0.4, digits: 3, set: (c) => oklchaToRgba({ ...lch, c }) },
        { key: "h", label: t.hue, value: lch.h, max: 360, unit: "°", set: (h) => oklchaToRgba({ ...lch, h }) },
      ];
    }
  }
}

export interface ColorFieldsProps {
  format: ColorPickerFormat;
  rgba: RgbaColor;
  hsva: HsvaColor;
  allowAlpha: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: ColorPickerLabels;
  onColor: (color: RgbaColor | HsvaColor) => void;
}

export function ColorFields({ format, rgba, hsva, allowAlpha, disabled, readOnly, labels, onColor }: ColorFieldsProps) {
  const theme = useTheme();
  const shared = { disabled, readOnly };
  const list = channels(format, rgba, hsva, labels);
  if (allowAlpha) list.push({ key: "a", label: labels.alpha, value: rgba.a * 100, max: 100, unit: "%", set: (a) => ({ ...hsva, a: a / 100 }) });
  const hex = (text: string) => {
    const typed = parseColorString(text);
    if (!typed) return null;
    // Six digits say nothing about alpha, so it stays.
    const says = /^#?(?:[\da-f]{4}|[\da-f]{8})$/i.test(text.trim()) || /\/|rgba|hsla/i.test(text);
    return { ...typed, a: allowAlpha && says ? typed.a : rgba.a };
  };
  return (
    <View style={{ flexDirection: "row", gap: theme.space[2] }}>
      {format === "hex" ? (
        <Field key="hex" {...shared} text={rgbaToHexString(rgba, false)} label={labels.hex} caption={labels.hex} grow={2} parse={hex} onColor={onColor} />
      ) : null}
      {list.map(({ key, label, value, max, digits = 0, unit = "", set }) => (
        <Field
          key={`${format}-${key}`}
          {...shared}
          numeric={digits ? "decimal-pad" : "number-pad"}
          text={String(round(value, digits))}
          label={label}
          caption={`${[...label][0] ?? ""}${unit && ` ${unit}`}`}
          grow={1}
          parse={(text) => {
            const typed = Number(text.trim().replace(",", ".").replace(/[%°]$/, ""));
            return text.trim() && Number.isFinite(typed) && typed >= 0 ? set(clamp(typed, 0, max)) : null;
          }}
          onColor={onColor}
        />
      ))}
    </View>
  );
}

interface FieldProps {
  text: string;
  label: string;
  caption: string;
  grow: number;
  numeric?: "number-pad" | "decimal-pad";
  disabled: boolean;
  readOnly: boolean;
  parse: (text: string) => RgbaColor | HsvaColor | null;
  onColor: (color: RgbaColor | HsvaColor) => void;
}

/** Keeps what is being typed until the field is left, so a half-typed or rounded value never jumps under the cursor. */
function Field({ text, label, caption, grow, numeric, disabled, readOnly, parse, onColor }: FieldProps) {
  const theme = useTheme();
  const [draft, setDraft] = useState<string | null>(null);
  const wrong = draft !== null && parse(draft) === null;
  return (
    <View style={{ flexGrow: grow, flexBasis: 0, gap: theme.space[1] }}>
      <FieldFrame
        size="sm"
        radius={theme.radius.colorPickerField}
        focused={draft !== null}
        disabled={disabled}
        readOnly={readOnly}
        status={wrong ? "error" : undefined}
        style={{ paddingHorizontal: theme.space[1] }}
      >
        <TextInput
          value={draft ?? text}
          editable={!disabled && !readOnly}
          aria-label={label}
          aria-invalid={wrong}
          selectTextOnFocus
          autoCapitalize="characters"
          autoCorrect={false}
          spellCheck={false}
          keyboardType={numeric ?? "default"}
          returnKeyType="done"
          onFocus={() => setDraft(text)}
          onBlur={() => setDraft(null)}
          onChangeText={(next) => {
            setDraft(next);
            const color = parse(next);
            if (color) onColor(color);
          }}
          style={[
            theme.type("sm", "medium"),
            { lineHeight: undefined, flex: 1, minWidth: 0, padding: 0, textAlign: "center", color: disabled ? theme.color.textDisabled : theme.color.text, outlineWidth: 0, fontVariant: ["tabular-nums"] },
          ]}
        />
      </FieldFrame>
      <BaseText aria-hidden importantForAccessibility="no" numberOfLines={1} style={[theme.type("xs"), { textAlign: "center", color: theme.color.textMuted }]}>{caption}</BaseText>
    </View>
  );
}
