import { Children, createContext, useContext, useMemo, useRef, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type AccessibilityActionEvent, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import { ContentStyleContext, controlText, useDirection, useReducedMotion, useRowCorner, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Collapse, Pressable } from "@virtari-packages/native-primitives";
import { mergeRefs, springTo, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { TREE, treePaint } from "./TreeView.tokens";
import { useTreeKeys } from "./useTreeKeys";

export type TreeSelectionMode = "none" | "single" | "multiple";

export interface TreeViewLabels {
  /** Said after a name. Default "Level 2". */
  level: (level: number) => string;
  expand: string;
  collapse: string;
}
const ENGLISH: TreeViewLabels = { level: (level) => `Level ${level}`, expand: "Expand", collapse: "Collapse" };

interface TreeViewContextValue {
  expanded: ReadonlySet<string>;
  selected: ReadonlySet<string>;
  selectionMode: TreeSelectionMode;
  toggleExpand: (id: string) => void;
  toggleSelect: (id: string) => void;
  labels: TreeViewLabels;
}
const TreeViewContext = createContext<TreeViewContextValue | null>(null);
const LevelContext = createContext(0);

export interface TreeViewProps extends Omit<ViewProps, "ref" | "role"> {
  selectionMode?: TreeSelectionMode;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Built-in words, in the app's language. */
  labels?: Partial<TreeViewLabels>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

const toggled = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);
const NONE: string[] = [];

/** Nested rows that unfold in place: folders, categories, an outline. */
export function TreeView({
  selectionMode = "none", expandedIds, defaultExpandedIds = NONE, onExpandedChange, selectedIds, defaultSelectedIds = NONE, onSelectionChange, labels, children, ref, ...props
}: TreeViewProps) {
  const [expanded, setExpanded] = useControllableState({ value: expandedIds, defaultValue: defaultExpandedIds, onChange: onExpandedChange });
  const [selected, setSelected] = useControllableState({ value: selectedIds, defaultValue: defaultSelectedIds, onChange: onSelectionChange });
  const root = useRef<ViewRef | null>(null);
  useTreeKeys(root);
  const value = useMemo<TreeViewContextValue>(() => ({
    expanded: new Set(expanded), selected: new Set(selected), selectionMode, labels: { ...ENGLISH, ...labels },
    toggleExpand: (id) => setExpanded((now) => toggled(now, id)),
    toggleSelect: (id) => setSelected((now) => (selectionMode === "multiple" ? toggled(now, id) : now.includes(id) ? [] : [id])),
  }), [expanded, selected, selectionMode, labels, setExpanded, setSelected]);
  return (
    <TreeViewContext.Provider value={value}>
      <View {...props} ref={mergeRefs(root, ref)} {...(Platform.OS === "web" ? { role: "tree" as const, "aria-multiselectable": selectionMode === "multiple" || undefined } : null)}>
        <LevelContext.Provider value={0}>{children}</LevelContext.Provider>
      </View>
    </TreeViewContext.Provider>
  );
}

export interface TreeViewGroupProps extends Omit<ViewProps, "ref" | "role"> { ref?: Ref<ViewRef> }

/** Rows one level further in, without a row of their own to fold them. */
export function TreeViewGroup(props: TreeViewGroupProps) {
  const level = useContext(LevelContext);
  return <LevelContext.Provider value={level + 1}><View {...props} role="group" /></LevelContext.Provider>;
}

export interface TreeViewItemProps extends Omit<ViewProps, "id" | "ref" | "role"> {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** More `TreeViewItem`s. The row then gets an arrow. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function TreeViewItem({ id, label, icon, disabled = false, children, accessibilityLabel, style, ref, ...props }: TreeViewItemProps) {
  const theme = useTheme();
  const tree = useContext(TreeViewContext);
  if (!tree) throw new Error("<TreeViewItem> must be inside <TreeView>.");
  const level = useContext(LevelContext);
  const radius = useRowCorner(theme.radius.treeItem);
  const { selectionMode, labels } = tree;
  const branch = Children.toArray(children).length > 0;
  const open = branch && tree.expanded.has(id);
  const selectable = selectionMode !== "none";
  const selected = selectable && tree.selected.has(id);
  const unfold = () => tree.toggleExpand(id);
  const web = Platform.OS === "web";
  const indent = level * TREE.indent;

  return (
    <View {...props} ref={ref} style={style}>
      <View style={styles.row}>
        <Pressable
          // Phones have no tree role. A row says its level, and unfolds through an action, because a reader sees it as one element.
          {...(web
            ? { role: "treeitem" as const, "aria-level": level + 1, "aria-expanded": branch ? open : undefined, "aria-selected": selectable ? selected : undefined, tabIndex: -1 as const }
            : { accessibilityRole: "button" as const, accessibilityValue: { text: labels.level(level + 1) } })}
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ expanded: branch ? open : undefined, selected: selectable ? selected : undefined }}
          accessibilityActions={branch ? [{ name: open ? "collapse" : "expand", label: open ? labels.collapse : labels.expand }] : undefined}
          onAccessibilityAction={({ nativeEvent }: AccessibilityActionEvent) => {
            if (disabled) return;
            if (nativeEvent.actionName === "activate") { if (selectable) tree.toggleSelect(id); else if (branch) unfold(); }
            else unfold();
          }}
          disabled={disabled}
          radius={radius}
          ringInset
          onPress={() => (selectable ? tree.toggleSelect(id) : branch ? unfold() : undefined)}
          style={(state) => ({
            flexDirection: "row", alignItems: "center", gap: theme.space[1.5], minHeight: theme.size.md, paddingVertical: theme.space[1.5],
            paddingStart: indent + TREE.chevron + theme.space[2] + theme.space[1.5], paddingEnd: theme.space[2],
            backgroundColor: treePaint(theme, selected, (state.pressed || state.hovered) && (selectable || branch)).background,
            opacity: disabled ? theme.opacity.disabled : 1,
          })}
        >
          {icon != null ? (
            <ContentStyleContext.Provider value={{ color: treePaint(theme, selected, false).icon, ownsIcons: true, iconSize: TREE.icon }}>
              <View aria-hidden importantForAccessibility="no-hide-descendants">{icon}</View>
            </ContentStyleContext.Provider>
          ) : null}
          <ContentStyleContext.Provider value={{ color: treePaint(theme, selected, false).ink, text: theme.type("sm", selected ? "medium" : "normal", "snug"), ownsIcons: true, iconSize: TREE.icon }}>
            <View style={styles.label}>{controlText(label, { numberOfLines: 2, style: styles.words })}</View>
            {selected ? <Icon icon={IconCheck} size={TREE.check} stroke={2.25} /> : null}
          </ContentStyleContext.Provider>
        </Pressable>
        {branch ? (
          <Pressable
            // The row carries the state and the action, so readers and the keyboard skip this one.
            accessible={false}
            aria-hidden
            importantForAccessibility="no-hide-descendants"
            focusable={false}
            tabIndex={-1}
            disabled={disabled}
            scale="icon"
            onPress={unfold}
            hitSlop={0}
            style={[styles.toggle, { start: 0, width: indent + TREE.chevron + theme.space[2] + theme.space[1.5], paddingEnd: theme.space[1.5], opacity: disabled ? theme.opacity.disabled : 1 }]}
          >
            <Chevron open={open} color={theme.color.iconMuted} />
          </Pressable>
        ) : null}
      </View>
      {branch ? <Collapse open={open}><LevelContext.Provider value={level + 1}><View {...(web ? { role: "group" as const } : null)}>{children}</View></LevelContext.Provider></Collapse> : null}
    </View>
  );
}

function Chevron({ open, color }: { open: boolean; color: string }) {
  const reduced = useReducedMotion();
  const closed = useDirection() === "rtl" ? 180 : 0;
  const turn = useDerivedValue(() => springTo(open ? 90 : closed, "press", reduced));
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return <Animated.View style={style}><ContentStyleContext.Provider value={{ color }}><Icon icon={IconChevronRight} size={TREE.chevron} stroke={2} /></ContentStyleContext.Provider></Animated.View>;
}

const styles = StyleSheet.create({
  row: { marginVertical: 1 },
  label: { flex: 1, minWidth: 0, alignItems: "flex-start" },
  words: { maxWidth: "100%" },
  toggle: { position: "absolute", top: 0, bottom: 0, alignItems: "flex-end", justifyContent: "center" },
});
