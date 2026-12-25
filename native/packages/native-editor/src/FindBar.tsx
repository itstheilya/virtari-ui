import { useEffect, useRef } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconChevronUp from "@tabler/icons-react-native/IconChevronUp";
import IconLetterCase from "@tabler/icons-react-native/IconLetterCase";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ContentStyleContext, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable, fieldFrameStyle } from "@virtari-packages/native-primitives";
import type { TextInputRef } from "@virtari-packages/native-utils";
import type { EditorLabels } from "./labels";
import type { EditorFind } from "./useFind";

function IconButton({ icon, label, onPress, selected, disabled }: { icon: IconComponent; label: string; onPress: () => void; selected?: boolean; disabled?: boolean }) {
  const theme = useTheme();
  const ink = selected ? theme.color.primaryText : theme.color.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      aria-pressed={selected}
      disabled={disabled}
      onPress={onPress}
      scale="icon"
      radius={theme.radius.control}
      style={({ pressed, hovered }) => ({ width: theme.size.sm, height: theme.size.sm, alignItems: "center", justifyContent: "center", backgroundColor: selected ? theme.color.primaryBg : pressed || hovered ? theme.color.surfaceHover : "transparent", opacity: disabled ? theme.opacity.disabled : 1 })}
    >
      <ContentStyleContext.Provider value={{ color: ink, iconSize: 20 }}><Icon icon={icon} /></ContentStyleContext.Provider>
    </Pressable>
  );
}

function TextButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      scale="control"
      radius={theme.radius.button}
      style={({ pressed, hovered }) => ({ minHeight: theme.size.sm, justifyContent: "center", paddingHorizontal: theme.space[3], backgroundColor: pressed || hovered ? theme.color.surfaceHover : theme.color.surfaceContainer, opacity: disabled ? theme.opacity.disabled : 1 })}
    >
      <BaseText style={[theme.type("sm", "medium"), { color: theme.color.text }]}>{label}</BaseText>
    </Pressable>
  );
}

function Field({ ref, ...props }: TextInputProps & { ref?: React.Ref<TextInputRef> }) {
  const theme = useTheme();
  return (
    <TextInput
      ref={ref}
      autoCapitalize="none"
      autoCorrect={false}
      placeholderTextColor={theme.color.textPlaceholder}
      {...props}
      style={[fieldFrameStyle(theme, { radius: theme.radius.control }), theme.type("sm"), { flexGrow: 1, flexShrink: 1, flexBasis: 140, minHeight: theme.size.sm, color: theme.color.text, paddingHorizontal: theme.space[3], paddingVertical: theme.space[2], includeFontPadding: false }]}
    />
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
        <Field ref={input} value={find.query} onChangeText={find.search} placeholder={labels.find.query} accessibilityLabel={labels.find.query} returnKeyType="search" inputMode="search" onSubmitEditing={() => find.step(1)} submitBehavior="submit" />
        <BaseText accessibilityLiveRegion="polite" style={[theme.type("sm"), { color: theme.color.textMuted, minWidth: theme.space[12], textAlign: "center", fontVariant: ["tabular-nums"] }]}>{count}</BaseText>
        <IconButton icon={IconChevronUp} label={labels.find.previous} onPress={() => find.step(-1)} disabled={none} />
        <IconButton icon={IconChevronDown} label={labels.find.next} onPress={() => find.step(1)} disabled={none} />
        <IconButton icon={IconLetterCase} label={labels.find.matchCase} selected={find.caseSensitive} onPress={() => find.setCaseSensitive(!find.caseSensitive)} />
        <IconButton icon={IconX} label={labels.find.close} onPress={() => find.setOpen(false)} />
      </View>
      {editable ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: theme.space[2] }}>
          <Field value={find.replacement} onChangeText={find.setReplacement} placeholder={labels.find.replace} accessibilityLabel={labels.find.replace} />
          <TextButton label={labels.find.replaceOne} onPress={find.replaceOne} disabled={none} />
          <TextButton label={labels.find.replaceAll} onPress={find.replaceAll} disabled={none} />
        </View>
      ) : null}
    </View>
  );
}
