import {
  Children, Fragment, cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useMemo, useState,
  useRef, type ReactElement, type ReactNode, type Ref,
} from "react";
import {
  AccessibilityInfo, Platform, ScrollView, StyleSheet, View, useWindowDimensions,
  type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewProps, type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import { ContentStyleContext, Surface, controlText, readableText, useTheme, useCorner } from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { fadeTo, type ViewRef } from "@virtari-packages/native-utils";
import { PinnedCell, Sideways } from "./Sideways";
import { SortMark } from "./SortMark";
import {
  MAX_COLUMN, MIN_COLUMN, SELECTED_STRIPE, tableAccent, tableColors, tableMetrics,
  type TableColor, type TableDensity, type TableMetrics, type TableSize,
} from "./Table.tokens";

export type TableVariant = "surface" | "plain" | "bordered" | "ghost";
export type TableRowStyle = "divided" | "striped" | "none";
export type TableLayout = "auto" | "fixed";
export type TableHeaderCase = "uppercase" | "sentence";
export type TableAlign = "start" | "center" | "end";
export type TableSticky = "start" | "end";
export type TableSortDirection = "ascending" | "descending" | "none";

const web = Platform.OS === "web";

interface Column { label?: string; sticky?: TableSticky; width?: number }
interface TableState {
  metrics: TableMetrics;
  variant: TableVariant;
  rows: TableRowStyle;
  color: TableColor;
  headerCase: TableHeaderCase;
  columns: Record<number, Column>;
  widths: number[];
  /** Whether a cell's width is exact, or the least it takes. */
  exact: (column: number) => boolean;
  describe: (column: number, value: Column) => void;
  measure: (column: number, width: number) => void;
}
const TableContext = createContext<TableState | null>(null);
function useTable(part: string) {
  const table = useContext(TableContext);
  if (!table) throw new Error(`Virtari Table: ${part} must be inside Table.`);
  return table;
}

type Section = "head" | "body" | "foot";
const SectionContext = createContext<Section>("body");
/** Place of a row in its section. */
const RowPlaceContext = createContext({ index: 0, last: false });
interface RowState { tints: (string | null)[]; divider: ViewStyle | null; marked: string | null }
const RowContext = createContext<RowState>({ tints: [], divider: null, marked: null });
/** Place of a cell in its row, in columns. */
const CellPlaceContext = createContext({ column: 0, last: false });

/** Children one by one, looking through fragments, because rows and cells need to know their place. */
function flat(children: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [child];
    const key = `${prefix}${child.key}`;
    return child.type === Fragment ? flat(child.props.children, key) : [cloneElement(child, { key })];
  });
}

export interface TableProps extends Omit<ViewProps, "ref" | "role"> {
  /** Frame. `surface` follows the app's surface style, `bordered` adds lines between columns, `plain` and `ghost` have no frame. */
  variant?: TableVariant;
  rows?: TableRowStyle;
  size?: TableSize;
  density?: TableDensity;
  /** Accent for selected rows and the sort arrow. */
  color?: TableColor;
  /** `auto` measures the content. `fixed` gives columns without a `width` an equal share. */
  layout?: TableLayout;
  headerCase?: TableHeaderCase;
  /** Keeps the header in view while the body scrolls. Give the table a height or `maxHeight` in `style`. */
  stickyHeader?: boolean;
  /** Dims the table, blocks touches and says `loadingLabel`. */
  loading?: boolean;
  loadingLabel?: string;
  /** Name of the table. The caption's words are used when it is left out. */
  accessibilityLabel?: string;
  /** `TableCaption`, `TableHeader`, `TableBody`, `TableFooter`. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function Table({
  variant = "surface", rows = "divided", size = "md", density = "normal", color = "primary", layout = "auto", headerCase = "uppercase",
  stickyHeader = false, loading = false, loadingLabel = "Loading", accessibilityLabel, style, children, ref, ...props
}: TableProps) {
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  // The table itself is not a stop for a phone's screen reader, so a busy state alone would go unheard.
  useEffect(() => { if (loading && !web) AccessibilityInfo.announceForAccessibility(loadingLabel); }, [loading, loadingLabel]);
  const framed = variant === "surface" || variant === "bordered";
  const metrics = useMemo(() => tableMetrics(theme, size, density), [theme, size, density]);
  const parts = flat(children);
  const is = (type: unknown) => (part: ReactNode): part is ReactElement<{ children?: ReactNode }> => isValidElement(part) && part.type === type;
  const caption = parts.find(is(TableCaption));
  const rest = parts.filter((part) => part !== caption);
  const label = accessibilityLabel ?? (caption ? readableText(caption.props.children) || undefined : undefined);
  const flatStyle = StyleSheet.flatten(style) as ViewStyle | undefined;
  const cover = framed ? theme.surface.surface.solid : (flatStyle?.backgroundColor as string | undefined) ?? theme.surface.canvas;
  const radius = useCorner(framed ? theme.radius.dataTable : 0);
  const bounded = stickyHeader || flatStyle?.height !== undefined || flatStyle?.maxHeight !== undefined || flatStyle?.flex !== undefined;

  const grid = (
    <Grid
      // Measured widths only grow, so anything that changes the size of all text starts over.
      key={`${size}-${density}-${fontScale}`}
      {...{ metrics, variant, rows, color, headerCase, layout, loading, cover, label }}
    >
      {bounded ? (
        <>
          {stickyHeader ? rest.filter(is(TableHeader)) : null}
          <ScrollView nestedScrollEnabled bounces={false} keyboardShouldPersistTaps="handled" style={styles.shrink}>
            {stickyHeader ? rest.filter((part) => !is(TableHeader)(part)) : rest}
          </ScrollView>
        </>
      ) : rest}
    </Grid>
  );
  const body = <>{grid}{caption}</>;
  return framed
    ? <Surface {...props} ref={ref} radius={radius} style={style}><View style={[styles.clip, styles.shrink, { borderRadius: radius }, variant === "bordered" && !theme.surface.surface.border ? { borderWidth: 1, borderColor: tableColors(theme).divider } : null]}>{body}</View></Surface>
    : <View {...props} ref={ref} style={style}>{body}</View>;
}

interface GridProps extends Pick<TableState, "metrics" | "variant" | "rows" | "color" | "headerCase"> {
  layout: TableLayout;
  loading: boolean;
  cover: string;
  label?: string;
  children: ReactNode;
}

function Grid({ metrics, variant, rows, color, headerCase, layout, loading, cover, label, children }: GridProps) {
  const [columns, setColumns] = useState<Record<number, Column>>({});
  const [natural, setNatural] = useState<number[]>([]);
  const [viewport, setViewport] = useState(0);

  const describe = useCallback((index: number, next: Column) => setColumns((now) => {
    const old = now[index];
    return old && old.label === next.label && old.sticky === next.sticky && old.width === next.width ? now : { ...now, [index]: next };
  }), []);
  const measure = useCallback((index: number, width: number) => setNatural((now) => {
    if (width <= (now[index] ?? 0) + 0.5) return now;
    const next = [...now];
    next[index] = width;
    return Array.from(next, (value) => value ?? 0);
  }), []);

  /* A cell is at least as wide as its share of the spare room, so what it measures after that is the share and
     not its content. When the room gets narrower, after a rotation or a split, the columns are measured afresh. */
  const room = useRef(0);
  const fitted = useRef(false);
  const resize = useCallback((width: number) => {
    // Only columns that were stretched to fit can get narrower. A table that already scrolled keeps its widths.
    if (fitted.current && width < room.current - 0.5) setNatural([]);
    room.current = width;
    setViewport(width);
  }, []);

  const count = Math.max(natural.length, ...Object.keys(columns).map((key) => Number(key) + 1), 0);
  const widths = useMemo(() => {
    const list = Array.from({ length: count }, (_, i) => columns[i]?.width ?? (layout === "auto" ? natural[i] ?? 0 : 0));
    if (!viewport) return list;
    const loose = list.map((_, i) => i).filter((i) => columns[i]?.width === undefined);
    const taken = list.reduce((sum, width) => sum + width, 0);
    if (!loose.length) return list;
    if (layout === "fixed") {
      const share = Math.max(MIN_COLUMN, (viewport - taken) / loose.length);
      loose.forEach((i) => { list[i] = share; });
    } else if (natural.length && taken < viewport) {
      const sum = loose.reduce((total, i) => total + list[i]!, 0) || 1;
      const spare = viewport - taken;
      loose.forEach((i) => { list[i] = list[i]! + (spare * list[i]!) / sum; });
    }
    return list;
  }, [count, columns, natural, layout, viewport]);

  const exact = useCallback((index: number) => layout === "fixed" || columns[index]?.width !== undefined, [layout, columns]);
  const state = useMemo<TableState>(
    () => ({ metrics, variant, rows, color, headerCase, columns, widths, exact, describe, measure }),
    [metrics, variant, rows, color, headerCase, columns, widths, exact, describe, measure],
  );
  fitted.current = layout === "auto" && natural.length > 0 && widths.reduce((sum, width) => sum + width, 0) <= viewport + 1;
  // Once shown it stays shown: a second measuring after a resize moves the columns, it does not blank the table.
  const seen = useRef(false);
  const measured = seen.current || (viewport > 0 && (layout === "fixed" ? count > 0 : natural.length > 0));
  seen.current = measured;
  const dim = useDerivedValue(() => fadeTo(loading ? 0.5 : 1, "fast"));
  const fade = useAnimatedStyle(() => ({ opacity: dim.value }));

  return (
    <TableContext.Provider value={state}>
      <Sideways cover={cover} onViewport={resize} label={label} style={styles.shrink}>
        <Animated.View
          role="table"
          accessibilityLabel={label}
          accessibilityState={{ busy: loading }}
          pointerEvents={loading ? "none" : "auto"}
          // Columns line up only after they are measured, so the first frame stays hidden.
          style={[styles.table, fade, measured ? null : styles.unmeasured]}
        >
          {children}
        </Animated.View>
      </Sideways>
    </TableContext.Provider>
  );
}

function SectionRows({ section, style, children, ref, ...props }: TableBodyProps & { section: Section }) {
  const all = flat(children);
  return (
    <SectionContext.Provider value={section}>
      <View role="rowgroup" {...props} ref={ref} style={style}>
        {all.map((row, index) => (
          <RowPlaceContext.Provider key={(row as ReactElement).key ?? index} value={{ index, last: index === all.length - 1 }}>{row}</RowPlaceContext.Provider>
        ))}
      </View>
    </SectionContext.Provider>
  );
}

export interface TableHeaderProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
export interface TableBodyProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
export interface TableFooterProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }

export const TableHeader = (props: TableHeaderProps) => <SectionRows {...props} section="head" />;
export const TableBody = (props: TableBodyProps) => <SectionRows {...props} section="body" />;
export const TableFooter = (props: TableFooterProps) => <SectionRows {...props} section="foot" />;

export interface TableRowProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "asChild"> {
  /** Tint and a stripe at the start edge. */
  selected?: boolean;
  /** Spoken before the first cell of a selected row, in the app's language. */
  selectedLabel?: string;
  /** Makes the whole row one button for touch and screen readers. Leave it out when cells hold their own controls. */
  onPress?: PressableProps["onPress"];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function TableRow({ selected = false, selectedLabel = "Selected", onPress, onLongPress, style, children, accessibilityState, ref, ...props }: TableRowProps) {
  const theme = useTheme();
  const { rows, color, variant } = useTable("TableRow");
  const section = useContext(SectionContext);
  const { index, last } = useContext(RowPlaceContext);
  const colors = tableColors(theme), accent = tableAccent(theme, color);
  const quiet = variant === "plain" || variant === "ghost";
  const base = section !== "body" ? (quiet ? null : colors.head) : selected ? accent.selected : rows === "striped" && index % 2 === 1 ? colors.stripe : null;
  const ruled = variant !== "ghost" && (section === "body" ? rows !== "none" && !last : true);
  const divider: ViewStyle | null = !ruled ? null : section === "foot"
    ? { borderTopWidth: 1, borderTopColor: colors.divider }
    : { borderBottomWidth: 1, borderBottomColor: colors.divider };

  let column = 0;
  const list = flat(children);
  const cells = list.map((cell, at) => {
    const place = { column, last: at === list.length - 1 };
    column += isValidElement<{ colSpan?: number }>(cell) ? cell.props.colSpan ?? 1 : 1;
    return <CellPlaceContext.Provider key={(cell as ReactElement).key ?? at} value={place}>{cell}</CellPlaceContext.Provider>;
  });
  const inside = (pressed: boolean) => (
    <RowContext.Provider value={{ tints: [base, pressed ? colors.pressed : null], divider, marked: selected && !onPress ? selectedLabel : null }}>
      {pressed ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.pressed }]} /> : null}
      {cells}
      {selected ? <PinnedCell edge="start" outer={false} pointerEvents="none" style={styles.stripe}><View style={[styles.fill, { backgroundColor: accent.solid }]} /></PinnedCell> : null}
    </RowContext.Provider>
  );
  const look = [styles.row, base ? { backgroundColor: base } : null, style];

  if (!onPress && !onLongPress) {
    const { disabled: _disabled, ...view } = props;
    return <View role="row" {...(view as ViewProps)} ref={ref} style={look}>{inside(false)}</View>;
  }
  return (
    <Pressable
      {...(web ? { role: "row" as const } : { accessibilityRole: "button" as const })}
      {...props}
      ref={ref}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityState={web ? accessibilityState : { ...accessibilityState, selected }}
      hitSlop={0}
      ringInset
      style={look}
    >
      {({ pressed, hovered }) => inside(pressed || hovered)}
    </Pressable>
  );
}

interface CellBase extends Omit<ViewProps, "ref"> {
  align?: TableAlign;
  /** Figures of equal width, aligned to the end. */
  numeric?: boolean;
  /** Lets text take more than one line. */
  wrap?: boolean;
  /** Keeps the column at its edge while the others scroll. Body cells take it from their head. */
  sticky?: TableSticky;
  colSpan?: number;
  ref?: Ref<ViewRef>;
}

/** Text of one cell. Strings are set by the table, elements keep their own look. */
function cellContent(children: ReactNode, text: StyleProp<TextStyle>, align: TableAlign, wrap: boolean, label?: string): ReactNode {
  const only = Children.toArray(children);
  if (only.length && only.every((part) => typeof part === "string" || typeof part === "number")) {
    return <Text align={align} numberOfLines={wrap ? undefined : 1} style={text} accessibilityLabel={label}>{only.join("")}</Text>;
  }
  return controlText(children, wrap ? undefined : { numberOfLines: 1 });
}

function useCell({ align: ownAlign, numeric = false, sticky: ownSticky, colSpan = 1 }: Pick<CellBase, "align" | "numeric" | "sticky" | "colSpan">) {
  const { metrics, variant, columns, widths, exact, measure } = useTable("TableCell");
  const theme = useTheme();
  const row = useContext(RowContext);
  const { column, last } = useContext(CellPlaceContext);
  const align = ownAlign ?? (numeric ? "end" : "start");
  const sticky = ownSticky ?? columns[column]?.sticky;
  const width = widths.slice(column, column + colSpan).reduce((sum, value) => sum + value, 0);
  const fits = exact(column);

  const between = sticky === "start" ? widths.map((_, i) => i).slice(0, column) : widths.map((_, i) => i).slice(column + colSpan);
  const shift = between.reduce((sum, i) => (columns[i]?.sticky === sticky ? sum : sum + widths[i]!), 0);
  const outer = columns[sticky === "start" ? column + colSpan : column - 1]?.sticky !== sticky;

  const style: StyleProp<ViewStyle> = [
    styles.cell,
    {
      minHeight: metrics.minHeight,
      paddingHorizontal: metrics.paddingHorizontal,
      paddingVertical: metrics.paddingVertical,
      alignItems: align === "end" ? "flex-end" : align === "center" ? "center" : "flex-start",
    },
    fits && width ? { width, overflow: "hidden" } : { minWidth: width, maxWidth: colSpan > 1 ? undefined : Math.max(MAX_COLUMN, width) },
    row.divider,
    variant === "bordered" && !last ? { borderEndWidth: 1, borderEndColor: tableColors(theme).divider } : null,
  ];
  const onLayout = (event: LayoutChangeEvent) => { if (!fits && colSpan === 1) measure(column, event.nativeEvent.layout.width); };
  return { column, row, align, sticky, shift, outer, style, onLayout, metrics };
}

function CellBox({ sticky, shift, outer, tints, ...props }: ViewProps & { ref?: Ref<ViewRef>; sticky?: TableSticky; shift: number; outer: boolean; tints: (string | null)[] }) {
  return sticky ? <PinnedCell {...props} edge={sticky} shift={shift} outer={outer} tints={tints} /> : <View {...props} />;
}

export interface TableHeadProps extends CellBase {
  /** Exact column width in points. */
  width?: number;
  /** Turns the label into a button with a sort arrow. Sort the rows yourself in `onSort`. */
  sortable?: boolean;
  sortDirection?: TableSortDirection;
  onSort?: () => void;
  sortIndicator?: ReactNode;
  /** Spoken state of the sort button, in the app's language. */
  sortLabels?: Record<TableSortDirection, string>;
}

const SORT_LABELS: Record<TableSortDirection, string> = { ascending: "sorted ascending", descending: "sorted descending", none: "not sorted" };

export function TableHead({
  align: ownAlign, numeric, wrap = false, sticky: ownSticky, colSpan, width, sortable = false, sortDirection = "none", onSort, sortIndicator, sortLabels = SORT_LABELS,
  style, children, onLayout: theirLayout, ...props
}: TableHeadProps) {
  const theme = useTheme();
  const { describe, headerCase, color } = useTable("TableHead");
  const section = useContext(SectionContext);
  const cell = useCell({ align: ownAlign, numeric, sticky: ownSticky, colSpan });
  const { column, metrics, align } = cell;
  const label = readableText(children) || undefined;
  useEffect(() => { if (section === "head") describe(column, { label, sticky: ownSticky, width }); }, [describe, section, column, label, ownSticky, width]);

  const sentence = headerCase === "sentence";
  const ink = sentence || (sortable && sortDirection !== "none") ? theme.color.text : theme.color.textMuted;
  const text: TextStyle = {
    ...theme.type(sentence ? metrics.text : metrics.head, "semibold"),
    color: ink,
    letterSpacing: sentence ? 0 : theme.tracking.wide * metrics.head,
    textTransform: sentence ? "none" : "uppercase",
    flexShrink: 1,
  };
  const content = <ContentStyleContext.Provider value={{ color: ink, text, iconSize: metrics.icon }}>{cellContent(children, text, align, wrap)}</ContentStyleContext.Provider>;
  return (
    <CellBox
      role={section === "head" ? "columnheader" : "rowheader"}
      {...(web && sortable ? { "aria-sort": sortDirection } : null)}
      {...props}
      sticky={cell.sticky} shift={cell.shift} outer={cell.outer} tints={cell.row.tints}
      onLayout={(event) => { cell.onLayout(event); theirLayout?.(event); }}
      style={[cell.style, sortable ? styles.bare : null, style]}
    >
      {sortable ? (
        <Pressable
          accessibilityRole="button"
          // Browsers say the state from the header cell. A button there must not carry a value.
          accessibilityValue={web ? undefined : { text: sortLabels[sortDirection] }}
          onPress={onSort}
          ringInset
          radius={theme.radius.xs}
          hitSlop={0}
          style={({ pressed, hovered }) => [
            styles.sort,
            { gap: theme.space[1.5], paddingHorizontal: metrics.paddingHorizontal, justifyContent: align === "center" ? "center" : "flex-start" },
            // The arrow goes to the inner side, so a heading over figures ends where they end.
            align === "end" ? { flexDirection: "row-reverse" } : null,
            pressed || hovered ? { backgroundColor: tableColors(theme).pressed } : null,
          ]}
        >
          {content}
          {sortIndicator ?? <SortMark direction={sortDirection} color={tableAccent(theme, color).solid} size={metrics.icon} />}
        </Pressable>
      ) : content}
    </CellBox>
  );
}

export interface TableCellProps extends CellBase {}

export function TableCell({ align: ownAlign, numeric = false, wrap = false, sticky, colSpan, style, children, onLayout: theirLayout, ...props }: TableCellProps) {
  const theme = useTheme();
  const { columns } = useTable("TableCell");
  const section = useContext(SectionContext);
  const cell = useCell({ align: ownAlign, numeric, sticky, colSpan });
  const ink = section === "foot" ? theme.color.textMuted : theme.color.text;
  const text: TextStyle = {
    ...theme.type(cell.metrics.text, section === "foot" ? "medium" : "normal"),
    color: ink,
    fontVariant: numeric ? ["tabular-nums"] : undefined,
  };
  // Phones have no table navigation, so a plain value is read together with its column.
  const head = columns[cell.column]?.label;
  const spoken = web ? undefined : [cell.column === 0 ? cell.row.marked : null, (colSpan ?? 1) === 1 ? head : null, readableText(children)].filter(Boolean).join(", ");
  return (
    <CellBox
      role="cell"
      {...(web && (colSpan ?? 1) > 1 ? { "aria-colspan": colSpan } : null)}
      {...props}
      sticky={cell.sticky} shift={cell.shift} outer={cell.outer} tints={cell.row.tints}
      onLayout={(event) => { cell.onLayout(event); theirLayout?.(event); }}
      style={[cell.style, style]}
    >
      <ContentStyleContext.Provider value={{ color: ink, text, iconSize: cell.metrics.icon + 2 }}>
        {cellContent(children, text, cell.align, wrap, spoken)}
      </ContentStyleContext.Provider>
    </CellBox>
  );
}

export interface TableCaptionProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }

/** Drawn under the table and used as its name. A direct child of `Table`. */
export function TableCaption({ style, children, ref, ...props }: TableCaptionProps) {
  const theme = useTheme();
  return (
    <View {...props} ref={ref} style={[{ padding: theme.space[3] }, style]}>
      <ContentStyleContext.Provider value={{ color: theme.color.textMuted, text: theme.type("sm") }}>
        {cellContent(children, { ...theme.type("sm"), color: theme.color.textMuted }, "start", true)}
      </ContentStyleContext.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  shrink: { flexGrow: 0, flexShrink: 1 },
  table: { flexGrow: 1, flexShrink: 1 },
  unmeasured: { opacity: 0 },
  row: { flexDirection: "row", alignItems: "stretch" },
  cell: { justifyContent: "center", flexShrink: 0, flexGrow: 0 },
  bare: { paddingHorizontal: 0, paddingVertical: 0, alignItems: "stretch" },
  sort: { flexGrow: 1, flexDirection: "row", alignItems: "center" },
  stripe: { position: "absolute", top: 0, bottom: 0, start: 0, width: SELECTED_STRIPE },
  fill: { flex: 1 },
});
