import { useMemo, type ReactNode } from "react";
import { View } from "react-native";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import { FieldContext, useTheme, type FieldState } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";

/** The least a field has to be, to show that a control reads its label, hint and error from `FieldContext`. */
export function FieldDemo({ label, hint, error, disabled, readOnly, required, children }: { label: string; hint?: string; error?: string; disabled?: boolean; readOnly?: boolean; required?: boolean; children: ReactNode }) {
  const theme = useTheme();
  const field = useMemo<FieldState>(() => ({ label, description: error ?? hint, invalid: !!error, disabled, readOnly, required }), [label, hint, error, disabled, readOnly, required]);
  return (
    <View style={{ gap: theme.spacing.labelGap }}>
      <Text size="2" weight="medium">{label}</Text>
      <FieldContext.Provider value={field}>{children}</FieldContext.Provider>
      {error ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.gapIconCompact }}>
          <Icon icon={IconAlertCircle} size="sm" color="danger" />
          <Text size="2" tone="danger" style={{ flexShrink: 1 }}>{error}</Text>
        </View>
      ) : hint ? <Text size="2" tone="muted">{hint}</Text> : null}
    </View>
  );
}
