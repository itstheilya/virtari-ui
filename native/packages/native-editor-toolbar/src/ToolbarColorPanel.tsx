import { Platform, View } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconCircleOff from "@tabler/icons-react-native/IconCircleOff";
import { ContentStyleContext, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { readableInk, TOOLBAR } from "./EditorToolbar.tokens";

export interface ToolbarSwatch { key: string; label: string; value: string }

export interface ToolbarColorPanelProps {
  swatches: ToolbarSwatch[];
  /** The color in use. Without it the first choice, no color, is the selected one. */
  value?: string;
  /** Null removes the color. */
  onSelect: (value: string | null) => void;
  /** Spoken name of the group, such as "Text color". */
  label: string;
  /** Name of the first choice, which removes the color. Default "No color". */
  clearLabel?: string;
}

const same = (a: string | undefined, b: string) => a !== undefined && a.trim().toLowerCase() === b.trim().toLowerCase();

/** Swatches for a text or highlight color. They wrap, and each is pressed through 44 points. */
export function ToolbarColorPanel({ swatches, value, onSelect, label, clearLabel = "No color" }: ToolbarColorPanelProps) {
  const theme = useTheme();
  const none = !value;
  const dot = { width: TOOLBAR.swatch, height: TOOLBAR.swatch, borderRadius: theme.radius.full, alignItems: "center", justifyContent: "center", borderWidth: 1 } as const;
  const choice = (key: string, name: string, color: string | null, chosen: boolean) => {
    // A color that cannot be read gets a dark disc under a white check, which shows on anything.
    const ink = color === null ? theme.color.text : readableInk(theme, color);
    return (
      <Pressable
        key={key}
        accessibilityRole="radio"
        accessibilityLabel={name}
        accessibilityState={{ checked: chosen }}
        aria-checked={Platform.OS === "web" ? chosen : undefined}
        onPress={() => onSelect(color)}
        scale="icon"
        radius={theme.radius.full}
        ringInset
        style={({ pressed, hovered }) => ({
          width: theme.targetMin, height: theme.targetMin, alignItems: "center", justifyContent: "center",
          borderWidth: 2, borderColor: chosen ? theme.color.text : "transparent",
          backgroundColor: pressed ? theme.color.surfaceActive : hovered ? theme.color.surfaceHover : "transparent",
        })}
      >
        <View style={[dot, { backgroundColor: color ?? "transparent", borderColor: color === null ? theme.color.borderInteractive : theme.color.divider }]}>
          <ContentStyleContext.Provider value={{ color: ink ?? theme.color.white, iconSize: TOOLBAR.swatchCheck }}>
            {chosen ? (
              <View style={ink === null ? { borderRadius: theme.radius.full, backgroundColor: theme.color.shadowTintStrong } : null}><Icon icon={IconCheck} stroke={3} /></View>
            ) : color === null ? <Icon icon={IconCircleOff} /> : null}
          </ContentStyleContext.Provider>
        </View>
      </Pressable>
    );
  };
  return (
    <View role="radiogroup" aria-label={label} accessibilityLabel={label} style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[0.5] }}>
      {choice("none", clearLabel, null, none)}
      {swatches.map((swatch) => choice(swatch.key, swatch.label, swatch.value, same(value, swatch.value)))}
    </View>
  );
}
