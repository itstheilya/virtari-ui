import type { Ref } from "react";
import type { StyleProp, TextInputProps, ViewStyle } from "react-native";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import { Icon } from "@virtari-packages/native-icons";
import { InputField, InputIcon } from "@virtari-packages/native-input";
import type { TextInputRef } from "@virtari-packages/native-utils";

export interface SearchFieldProps extends Omit<TextInputProps, "style" | "ref" | "value" | "defaultValue" | "onChangeText"> {
  value: string;
  onValueChange: (value: string) => void;
  clearLabel?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

/** The search row at the top of a sheet. */
export function SearchField({ value, onValueChange, placeholder = "Search…", clearLabel = "Clear search", accessibilityLabel, ref, ...props }: SearchFieldProps) {
  return (
    <InputField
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
      value={value}
      onChangeText={onValueChange}
      leftSection={<InputIcon><Icon icon={IconSearch} /></InputIcon>}
      clearable
      clearLabel={clearLabel}
    />
  );
}
