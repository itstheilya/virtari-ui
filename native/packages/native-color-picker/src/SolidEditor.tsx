import { useRef, useState } from "react";
import { View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useTheme } from "@virtari-packages/native-core";
import { ChannelSlider } from "./ChannelSlider";
import { ColorArea } from "./ColorArea";
import { ColorFields } from "./ColorFields";
import { Checker, ColorFill, useSvgId } from "./ColorFill";
import { PICKER } from "./ColorPicker.tokens";
import { Segments } from "./Segments";
import { hsvaToRgba, rgbaToHexString, rgbaToHsva } from "./color-utils";
import type { ColorPickerLabels } from "./labels";
import type { ColorPickerFormat, HsvaColor, RgbaColor } from "./types";

const RAINBOW = [0, 60, 120, 180, 240, 300, 360].map((h) => ({ at: h / 360, color: rgbaToHexString(hsvaToRgba({ h, s: 100, v: 100, a: 1 }), false) }));
const same = (a: RgbaColor, b: RgbaColor) => a.r === b.r && a.g === b.g && a.b === b.b && Math.abs(a.a - b.a) < 0.002;
/** Gray has no hue and black no saturation, so they keep the last ones and the thumbs stay where they are. */
const inherit = (next: HsvaColor, last: HsvaColor): HsvaColor =>
  ({ ...next, h: next.s === 0 || next.v === 0 ? last.h : next.h, s: next.v === 0 ? last.s : next.s });

export interface SolidEditorProps {
  color: RgbaColor;
  format: ColorPickerFormat;
  formats: readonly ColorPickerFormat[];
  allowAlpha: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: ColorPickerLabels;
  onFormatChange: (format: ColorPickerFormat) => void;
  /** `done` is false while a finger is still moving. */
  onChange: (color: RgbaColor, done: boolean) => void;
}

export function SolidEditor({ color, format, formats, allowAlpha, disabled, readOnly, labels, onFormatChange, onChange }: SolidEditorProps) {
  const theme = useTheme();
  const id = useSvgId();
  const [kept, setKept] = useState(() => rgbaToHsva(color));
  let hsva = kept;
  if (!same(hsvaToRgba(kept), color)) {
    hsva = inherit(rgbaToHsva(color), kept);
    // A color that does not survive the round trip must not render forever.
    if (hsva.h !== kept.h || hsva.s !== kept.s || hsva.v !== kept.v || hsva.a !== kept.a) setKept(hsva);
  }
  // Several moves can arrive before the next render.
  const latest = useRef(hsva);
  latest.current = hsva;
  const h = useSharedValue(hsva.h), s = useSharedValue(hsva.s), v = useSharedValue(hsva.v), a = useSharedValue(hsva.a * 100);
  const locked = disabled || readOnly;

  const change = (patch: Partial<HsvaColor>, done: boolean) => {
    const next = { ...latest.current, ...patch };
    latest.current = next;
    setKept(next);
    onChange(hsvaToRgba(next), done);
  };
  const hex = rgbaToHexString(color, false);

  return (
    <View style={{ gap: theme.space[3] }}>
      <ColorArea saturation={hsva.s} brightness={hsva.v} hue={h} s={s} v={v} locked={locked} labels={labels} onChange={change} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[3] }}>
        <View accessible accessibilityRole="image" accessibilityLabel={`${labels.color}: ${rgbaToHexString(color)}`}>
          <ColorFill
            checker
            value={{ type: "solid", color }}
            style={{ width: theme.size.md, height: theme.size.md, borderRadius: theme.radius.full, borderWidth: 1, borderColor: theme.color.divider }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <ChannelSlider
            testID="hue-slider"
            label={labels.hue}
            value={hsva.h}
            text={`${Math.round(hsva.h)}°`}
            max={360}
            position={h}
            thumb={{ h, s: 100, v: 100, a: 1 }}
            locked={locked}
            onChange={(next, done) => change({ h: next }, done)}
            track={(x) => (
              <>
                <Defs>
                  <LinearGradient id={`${id}h`} gradientUnits="userSpaceOnUse" x1={x(0)} y1={0} x2={x(1)} y2={0}>
                    {RAINBOW.map((stop) => <Stop key={stop.at} offset={stop.at} stopColor={stop.color} />)}
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill={`url(#${id}h)`} />
              </>
            )}
          />
          {allowAlpha ? (
            <ChannelSlider
              testID="alpha-slider"
              label={labels.alpha}
              value={hsva.a * 100}
              text={`${Math.round(hsva.a * 100)}%`}
              max={100}
              position={a}
              thumb={{ h, s, v, a: 1 }}
              locked={locked}
              onChange={(next, done) => change({ a: next / 100 }, done)}
              track={(x) => (
                <>
                  <Checker id={`${id}c`} />
                  <Defs>
                    <LinearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1={x(0)} y1={0} x2={x(1)} y2={0}>
                      <Stop offset="0" stopColor={hex} stopOpacity={0} />
                      <Stop offset="1" stopColor={hex} stopOpacity={1} />
                    </LinearGradient>
                  </Defs>
                  <Rect width="100%" height="100%" fill={`url(#${id}a)`} />
                </>
              )}
            />
          ) : null}
        </View>
      </View>
      {formats.length > 1 ? (
        <Segments
          label={labels.format}
          value={format}
          disabled={disabled}
          options={formats.map((name) => ({ value: name, label: name.toUpperCase() }))}
          onChange={onFormatChange}
        />
      ) : null}
      <ColorFields
        format={format}
        rgba={color}
        hsva={hsva}
        allowAlpha={allowAlpha}
        disabled={disabled}
        readOnly={readOnly}
        labels={labels}
        onColor={(next) => ("v" in next ? change(next, true) : change(inherit(rgbaToHsva(next), latest.current), true))}
      />
    </View>
  );
}
