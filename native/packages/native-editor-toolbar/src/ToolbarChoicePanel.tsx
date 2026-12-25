import { Platform, View } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import { BaseText, ContentStyleContext, useItemCorner, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { TOOLBAR } from "./EditorToolbar.tokens";

export interface ToolbarChoice { key: string; label: string; description?: string; icon?: IconComponent; selected?: boolean; disabled?: boolean }

export interface ToolbarChoicePanelProps {
  /** Spoken name of the group. */
  label: string;
  options: ToolbarChoice[];
  onSelect: (key: string) => void;
  /** `grid` for block types, `list` for rows with a description, `row` for a few icons such as alignment. Default `grid`. */
  layout?: "grid" | "list" | "row";
}

/** Choices for a toolbar menu: block types, alignment, font size, table actions. */
export function ToolbarChoicePanel({ label, options, onSelect, layout = "grid" }: ToolbarChoicePanelProps) {
  const theme = useTheme();
  const list = layout === "list";
  const grid = layout === "grid";
  const row = useItemCorner(theme.space[2], theme.radius.navItem);
  // Tiles have a margin under them, so the corner of the bar is this far from them.
  const tile = Math.min(theme.radius.navItem, useItemCorner(theme.space[3], theme.radius.navItem));
  return (
    <View role="group" aria-label={label} accessibilityLabel={label} style={list ? { gap: theme.space[0.5] } : { flexDirection: "row", flexWrap: "wrap", columnGap: theme.space[1], rowGap: grid ? 0 : theme.space[1] }}>
      {options.map(({ key, label: name, description, icon, selected, disabled }) => {
        const ink = selected ? theme.color.primaryText : theme.color.text;
        // An icon alone, where there is one: alignment reads faster as a picture.
        const bare = layout === "row" && icon !== undefined;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={name}
            accessibilityHint={list ? undefined : description}
            accessibilityState={selected === undefined ? undefined : { selected }}
            aria-pressed={Platform.OS === "web" ? selected : undefined}
            disabled={disabled}
            onPress={() => onSelect(key)}
            scale={list ? "wide" : "control"}
            light={ink}
            radius={list ? row : grid ? tile : theme.radius.navItem}
            ringInset
            style={({ pressed, hovered }) => [
              {
                flexDirection: "row", alignItems: "center", gap: theme.space[2], minHeight: theme.targetMin, paddingVertical: theme.space[1.5],
                paddingHorizontal: bare ? 0 : theme.space[3], opacity: disabled ? theme.opacity.disabled : 1,
                backgroundColor: selected ? theme.color.primaryBg : pressed ? theme.color.surfaceActive : hovered || !list ? theme.color.surfaceHover : "transparent",
              },
              // A tile stacks its icon on its name, so three fit across the narrowest bar.
              grid ? { flexDirection: "column", justifyContent: "center", gap: theme.space[1], flexGrow: 1, flexShrink: 1, flexBasis: TOOLBAR.tile, maxWidth: TOOLBAR.tileMax, minHeight: theme.size["3xl"], paddingHorizontal: theme.space[1.5], marginBottom: theme.space[1] } : null,
              bare ? { minWidth: theme.targetMin, justifyContent: "center" } : null,
            ]}
          >
            <ContentStyleContext.Provider value={{ color: ink, iconSize: TOOLBAR.icon }}>
              {icon ? <Icon icon={icon} /> : null}
              {bare ? null : (
                <View style={{ flexShrink: 1, flexGrow: list ? 1 : 0 }}>
                  <BaseText style={[theme.type(grid ? "xs" : "sm", "medium"), { color: ink, textAlign: grid ? "center" : undefined }]}>{name}</BaseText>
                  {list && description ? <BaseText style={[theme.type("xs"), { color: selected ? ink : theme.color.textMuted }]}>{description}</BaseText> : null}
                </View>
              )}
              {list && selected ? <Icon icon={IconCheck} /> : null}
            </ContentStyleContext.Provider>
          </Pressable>
        );
      })}
      {/* Empty cells keep the tiles of the last row as wide as the others. */}
      {grid ? Array.from({ length: TOOLBAR.tileFill }, (_, index) => <View key={index} style={{ flexGrow: 1, flexShrink: 1, flexBasis: TOOLBAR.tile, maxWidth: TOOLBAR.tileMax }} />) : null}
    </View>
  );
}
