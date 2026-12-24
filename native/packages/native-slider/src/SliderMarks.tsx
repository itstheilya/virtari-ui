import { useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { ContentStyleContext, controlText, useTheme } from "@virtari-packages/native-core";

export interface MarkItem { value: number; label?: ReactNode }

export function SliderMark({ vertical, at, across, size, color }: { vertical: boolean; at: number; across: number; size: number; color: string }) {
  const x = vertical ? across : at, y = vertical ? at : across;
  return <View pointerEvents="none" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

/** Centred on its mark, and kept inside the ends of the slider. */
export function SliderMarkLabel({ vertical, at, length, onDepth, children }: { vertical: boolean; at: number; length: number; onDepth: (size: number) => void; children: ReactNode }) {
  const theme = useTheme();
  const [size, setSize] = useState(0);
  const content = useMemo(() => ({ color: theme.color.textMuted, text: theme.type("xs") }), [theme]);
  const head = Math.max(0, Math.min(length - size, at - size / 2));
  return (
    <View
      pointerEvents="none"
      onLayout={({ nativeEvent: { layout } }) => {
        setSize(vertical ? layout.height : layout.width);
        onDepth(Math.ceil(vertical ? layout.width : layout.height));
      }}
      style={[{ position: "absolute", opacity: size ? 1 : 0 }, vertical ? { left: 0, top: head } : { top: 0, left: head }]}
    >
      <ContentStyleContext.Provider value={content}>{controlText(children, { numberOfLines: 1 })}</ContentStyleContext.Provider>
    </View>
  );
}
