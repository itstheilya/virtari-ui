import type { ReactNode } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Heading, Text } from "@virtari-packages/native-text";

/** One titled group of examples on a component page. */
export function Demo({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.stackGap }}>
      <View style={{ gap: theme.spacing.labelGap }}>
        <Heading level={3} size="3">{title}</Heading>
        {description ? <Text size="2" tone="muted">{description}</Text> : null}
      </View>
      {children}
    </View>
  );
}

/** Examples side by side. They wrap when they run out of room. */
export function DemoRow({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: theme.spacing.stackGap }}>{children}</View>;
}
