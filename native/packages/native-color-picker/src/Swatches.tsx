import { View } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import { ContentStyleContext, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { chooseForeground } from "@virtari-packages/native-color-engine";
import { ColorFill } from "./ColorFill";
import { PICKER } from "./ColorPicker.tokens";
import { parseColorString, rgbaToHexString } from "./color-utils";
import type { ColorPickerSwatch, RgbaColor } from "./types";

export interface SwatchesProps {
  label: string;
  swatches: readonly ColorPickerSwatch[];
  color: RgbaColor;
  allowAlpha: boolean;
  disabled: boolean;
  onPick: (color: RgbaColor) => void;
}

export function Swatches({ label, swatches, color, allowAlpha, disabled, onPick }: SwatchesProps) {
  const theme = useTheme();
  const current = rgbaToHexString(color);
  return (
    <View role="group" aria-label={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.targetMin - PICKER.swatch }}>
      {swatches.map((entry, index) => {
        const { color: css, label: name } = typeof entry === "string" ? { color: entry, label: undefined } : entry;
        const parsed = parseColorString(css);
        if (!parsed) return null;
        const swatch = allowAlpha ? parsed : { ...parsed, a: 1 };
        const hex = rgbaToHexString(swatch);
        const selected = hex === current;
        return (
          <Pressable
            key={`${hex}-${index}`}
            accessibilityRole="button"
            accessibilityLabel={name ?? hex}
            accessibilityState={{ selected }}
            disabled={disabled}
            scale="icon"
            radius={PICKER.swatch / 2}
            onPress={() => onPick(swatch)}
          >
            <ColorFill
              checker={swatch.a < 1}
              value={{ type: "solid", color: swatch }}
              style={{ width: PICKER.swatch, height: PICKER.swatch, borderRadius: PICKER.swatch / 2, borderWidth: 1, borderColor: theme.color.divider, alignItems: "center", justifyContent: "center" }}
            >
              {selected ? (
                <ContentStyleContext.Provider value={{ color: swatch.a < 0.5 ? theme.color.black : chooseForeground(rgbaToHexString(swatch, false)).color, iconSize: 18 }}>
                  <Icon icon={IconCheck} stroke={2.5} />
                </ContentStyleContext.Provider>
              ) : null}
            </ColorFill>
          </Pressable>
        );
      })}
    </View>
  );
}
