import { useEffect, useRef } from "react";
import { View } from "react-native";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconChevronUp from "@tabler/icons-react-native/IconChevronUp";
import IconLetterCase from "@tabler/icons-react-native/IconLetterCase";
import IconX from "@tabler/icons-react-native/IconX";
import { Button } from "@virtari-packages/native-button";
import { BaseText, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Input, type InputProps } from "@virtari-packages/native-input";
import type { TextInputRef } from "@virtari-packages/native-utils";
import type { EditorLabels } from "./labels";
import type { EditorFind } from "./useFind";

function IconButton({ icon, label, onPress, selected, disabled }: { icon: IconComponent; label: string; onPress: () => void; selected?: boolean; disabled?: boolean }) {
  return (
    <Button
      variant={selected ? "soft" : "ghost"}
      color={selected ? "primary" : "contrast"}
      size="sm"
      iconOnly
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      aria-pressed={selected}
      disabled={disabled}
      onPress={onPress}
    >
      <Icon icon={icon} />
    </Button>
  );
}

function FindField({ ref, ...props }: InputProps) {
  return (
    <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 140 }}>
      <Input ref={ref} size="sm" autoCapitalize="none" autoCorrect={false} {...props} />
    </View>
  );
}

/** Find and replace, drawn above the document. It wraps onto more rows in a narrow editor. */
export function FindBar({ find, labels, editable }: { find: EditorFind; labels: EditorLabels; editable: boolean }) {
  const theme = useTheme();
  const input = useRef<TextInputRef>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const none = !find.matches.length;
  const count = !find.query ? "" : none ? labels.find.none : labels.find.count.replace("{index}", String(find.index + 1)).replace("{count}", String(find.matches.length));
  return (
    <View accessibilityLabel={labels.find.open} style={{ gap: theme.space[2], paddingBottom: theme.space[3], marginBottom: theme.space[3], borderBottomWidth: 1, borderBottomColor: theme.color.borderSubtle }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: theme.space[1] }}>
        <FindField ref={input} value={find.query} onChangeText={find.search} placeholder={labels.find.query} accessibilityLabel={labels.find.query} returnKeyType="search" inputMode="search" onSubmitEditing={() => find.step(1)} submitBehavior="submit" />
        <BaseText accessibilityLiveRegion="polite" style={[theme.type("sm"), { color: theme.color.textMuted, minWidth: theme.space[12], textAlign: "center", fontVariant: ["tabular-nums"] }]}>{count}</BaseText>
        <IconButton icon={IconChevronUp} label={labels.find.previous} onPress={() => find.step(-1)} disabled={none} />
        <IconButton icon={IconChevronDown} label={labels.find.next} onPress={() => find.step(1)} disabled={none} />
        <IconButton icon={IconLetterCase} label={labels.find.matchCase} selected={find.caseSensitive} onPress={() => find.setCaseSensitive(!find.caseSensitive)} />
        <IconButton icon={IconX} label={labels.find.close} onPress={() => find.setOpen(false)} />
      </View>
      {editable ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: theme.space[2] }}>
          <FindField value={find.replacement} onChangeText={find.setReplacement} placeholder={labels.find.replace} accessibilityLabel={labels.find.replace} />
          <Button variant="soft" color="contrast" size="sm" onPress={find.replaceOne} disabled={none}>{labels.find.replaceOne}</Button>
          <Button variant="soft" color="contrast" size="sm" onPress={find.replaceAll} disabled={none}>{labels.find.replaceAll}</Button>
        </View>
      ) : null}
    </View>
  );
}
