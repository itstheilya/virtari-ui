import { useId, useState, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Pattern, RadialGradient, Rect, Stop } from "react-native-svg";
import { useTheme } from "@virtari-packages/native-core";
import { PICKER } from "./ColorPicker.tokens";
import { normalizeColorPickerValue, rgbaToHexString } from "./color-utils";
import type { ColorPickerValue, ColorStop } from "./types";

export const useSvgId = () => `vds${useId().replace(/[^\w]/g, "")}`;

export const stopsOf = (stops: ColorStop[]) => stops.map((stop) => (
  <Stop key={stop.id} offset={stop.position / 100} stopColor={rgbaToHexString(stop.color, false)} stopOpacity={stop.color.a} />
));

/** The gray squares behind anything translucent. */
export function Checker({ id }: { id: string }) {
  const { color } = useTheme();
  const cell = PICKER.checker;
  return (
    <>
      <Defs>
        <Pattern id={id} width={cell * 2} height={cell * 2} patternUnits="userSpaceOnUse">
          <Rect width={cell * 2} height={cell * 2} fill={color.white} />
          <Rect width={cell} height={cell} fill={color.black} fillOpacity={0.16} />
          <Rect x={cell} y={cell} width={cell} height={cell} fill={color.black} fillOpacity={0.16} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </>
  );
}

export interface ColorFillProps {
  /** What the picker gives: a color, a gradient string or a `ColorPickerValue`. */
  value: string | ColorPickerValue;
  /** Shows a checkerboard through translucent colors. */
  checker?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Paints a picked color or gradient behind its children, because a native view cannot take a CSS background. */
export function ColorFill({ value, checker = false, style, children }: ColorFillProps) {
  const id = useSvgId();
  const [{ w, h }, setBox] = useState({ w: 0, h: 0 });
  const fill = normalizeColorPickerValue(value);
  return (
    <View
      style={[styles.clip, style]}
      onLayout={({ nativeEvent: { layout } }) => setBox((now) => (now.w === layout.width && now.h === layout.height ? now : { w: layout.width, h: layout.height }))}
    >
      {w > 0 && h > 0 ? (
        <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
          {checker ? <Checker id={`${id}c`} /> : null}
          <Defs>{gradient(`${id}g`, fill, w, h)}</Defs>
          <Rect
            width={w}
            height={h}
            fill={fill.type === "solid" ? rgbaToHexString(fill.color, false) : `url(#${id}g)`}
            fillOpacity={fill.type === "solid" ? fill.color.a : 1}
          />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

/* CSS geometry: a linear gradient runs corner to corner, a radial one to the farthest corner. */
function gradient(id: string, value: ColorPickerValue, w: number, h: number) {
  if (value.type === "solid") return null;
  if (value.type === "linear") {
    const angle = (value.angle * Math.PI) / 180;
    const reach = (Math.abs(w * Math.sin(angle)) + Math.abs(h * Math.cos(angle))) / 2;
    const dx = Math.sin(angle) * reach, dy = -Math.cos(angle) * reach;
    return (
      <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={w / 2 - dx} y1={h / 2 - dy} x2={w / 2 + dx} y2={h / 2 + dy}>
        {stopsOf(value.stops)}
      </LinearGradient>
    );
  }
  const cx = (value.centerX / 100) * w, cy = (value.centerY / 100) * h;
  const far = { x: Math.max(Math.abs(cx), Math.abs(w - cx)), y: Math.max(Math.abs(cy), Math.abs(h - cy)) };
  const rx = value.shape === "circle" ? Math.hypot(far.x, far.y) : far.x * Math.SQRT2;
  const ry = value.shape === "circle" ? rx : far.y * Math.SQRT2;
  return (
    <RadialGradient id={id} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} fx={0} fy={0} gradientTransform={`matrix(${rx} 0 0 ${ry} ${cx} ${cy})`}>
      {stopsOf(value.stops)}
    </RadialGradient>
  );
}

const styles = StyleSheet.create({ clip: { overflow: "hidden" } });
