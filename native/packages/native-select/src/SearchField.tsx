import { useState, type Ref } from "react";
import { I18nManager, Platform, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconX from "@tabler/icons-react-native/IconX";
import { useDirection, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { FieldFrame, Pressable } from "@virtari-packages/native-primitives";
import { composeHandlers, type TextInputRef } from "@virtari-packages/native-utils";

export interface SearchFieldProps extends Omit<TextInputProps, "style" | "ref" | "value" | "onChangeText"> {
  value: string;
  onValueChange: (value: string) => void;
  clearLabel?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

/** The search row at the top of a sheet. */
export function SearchField({ value, onValueChange, placeholder = "Search…", clearLabel = "Clear search", accessibilityLabel, onFocus, onBlur, style, ref, ...props }: SearchFieldProps) {
  const theme = useTheme();
  // React Native has no `start` for text, and swaps the sides when the whole app is right-to-left.
  const start = (useDirection() === "ltr") !== (Platform.OS !== "web" && I18nManager.isRTL) ? "left" : "right";
  const [focused, setFocused] = useState(false);
  return (
    <View style={style}>
      <FieldFrame focused={focused}>
        <Icon icon={IconSearch} size={18} color="muted" />
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          enterKeyHint="search"
          {...props}
          ref={ref}
          role="searchbox"
          accessibilityLabel={accessibilityLabel ?? placeholder}
          placeholder={placeholder}
          placeholderTextColor={theme.color.textPlaceholder}
          selectionColor={theme.color.primarySolid}
          value={value}
          onChangeText={onValueChange}
          onFocus={composeHandlers(onFocus, () => setFocused(true))}
          onBlur={composeHandlers(onBlur, () => setFocused(false))}
          style={[
            theme.type("base"),
            // A line height on a single-line input pushes the text off centre on iOS.
            { flex: 1, minWidth: 0, lineHeight: undefined, minHeight: theme.size.md - 2, paddingVertical: 0, color: theme.color.text, textAlign: start },
            Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null,
          ]}
        />
        {value ? (
          <Pressable accessibilityRole="button" accessibilityLabel={clearLabel} scale="icon" radius={theme.radius.full} onPress={() => onValueChange("")} style={{ padding: theme.space[1] }}>
            <Icon icon={IconX} size={16} color="muted" />
          </Pressable>
        ) : null}
      </FieldFrame>
    </View>
  );
}
