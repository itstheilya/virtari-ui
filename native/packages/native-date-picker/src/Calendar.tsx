import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import { GregorianCalendar, type CalendarDate } from "@internationalized/date";
import { BaseText, directionProps, useDirection, useReducedMotion, useTheme, type Theme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { fadeTo, rubberBand, springTo, useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { CALENDAR, CALENDAR_SIZES, calendarPaint, type CalendarPaint, type DatePickerSize } from "./DatePicker.tokens";
import { ScrollWheel } from "./Wheel";
import { clampDay, dayOf, sameMonth, shapeValue, timeOf, todayIn, type CalendarSystem, type DateRange, type DateValue } from "./date-utils";
import {
  LocaleView, dayOfWeek, formatNumber, monthName, spokenDate, useDateLocale, weekColumns, weekdayName,
  type DateLocale, type FirstDay, type WeekdayStyle,
} from "./i18n";

export type CalendarView = "days" | "months" | "years";

/** Lets a parent with its own action bar confirm or drop the month and year wheels. */
export interface CalendarHandle {
  getView: () => CalendarView;
  setView: (view: CalendarView) => void;
  hasMonthDraft: () => boolean;
  hasYearDraft: () => boolean;
  applyMonthDraft: () => void;
  applyYearDraft: () => void;
  cancelDraft: () => void;
}

/** Every word the calendar says or shows, for translation. */
export interface CalendarLabels {
  previousMonth: string;
  nextMonth: string;
  chooseMonth: string;
  chooseYear: string;
  month: string;
  year: string;
  cancel: string;
  changeMonth: string;
  changeYear: string;
  today: string;
  unavailable: string;
  rangeStart: string;
  rangeEnd: string;
  /** Hint on every day while a range has only its first end. */
  chooseEnd: string;
}
export const CALENDAR_LABELS: CalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  chooseMonth: "Choose month",
  chooseYear: "Choose year",
  month: "Month",
  year: "Year",
  cancel: "Cancel",
  changeMonth: "Change month",
  changeYear: "Change year",
  today: "Today",
  unavailable: "Not available",
  rangeStart: "Start of range",
  rangeEnd: "End of range",
  chooseEnd: "Choose the last day of the range",
};

interface CalendarSharedProps {
  size?: DatePickerSize;
  /** Paints the selection in the danger color. */
  invalid?: boolean;
  calendar?: CalendarSystem;
  locale?: string;
  minValue?: DateValue | null;
  maxValue?: DateValue | null;
  isDateUnavailable?: (date: DateValue) => boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  /** The month shown first when nothing is selected. Default is today. */
  defaultFocusedValue?: DateValue;
  firstDayOfWeek?: FirstDay;
  weekdayStyle?: WeekdayStyle;
  labels?: Partial<CalendarLabels>;
  footer?: ReactNode;
  accessibilityLabel?: string;
  onViewChange?: (view: CalendarView) => void;
  apiRef?: { current: CalendarHandle | null };
  /** Hides the Cancel and Change buttons under the wheels. The parent then drives them through `apiRef`. */
  hideInternalActions?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export interface CalendarProps extends CalendarSharedProps {
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onChange?: (value: DateValue) => void;
}

export interface RangeCalendarProps extends CalendarSharedProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange) => void;
  /** Lets a range run across days that are not available. */
  allowsNonContiguousRanges?: boolean;
}

export function Calendar({ locale, calendar, style, value, defaultValue = null, onChange, ...props }: CalendarProps) {
  const at = useDateLocale(locale, calendar);
  const [current, setCurrent] = useControllableState<DateValue | null>({ value, defaultValue, onChange: (next) => { if (next) onChange?.(next); } });
  const template = current ?? defaultValue;
  const selected = useMemo(() => (current ? dayOf(current, at.calendar) : null), [current, at.calendar]);
  return (
    <LocaleView at={at} style={style}>
      <CalendarBody
        {...props}
        at={at}
        range={false}
        start={selected}
        end={selected}
        onPick={(start) => setCurrent(shapeValue(start, timeOf(template), template, template?.calendar ?? GREGORIAN))}
      />
    </LocaleView>
  );
}

export function RangeCalendar({ locale, calendar, style, value, defaultValue = null, onChange, ...props }: RangeCalendarProps) {
  const at = useDateLocale(locale, calendar);
  const [current, setCurrent] = useControllableState<DateRange | null>({ value, defaultValue, onChange: (next) => { if (next) onChange?.(next); } });
  const template = current ?? defaultValue;
  const start = useMemo(() => (current ? dayOf(current.start, at.calendar) : null), [current, at.calendar]);
  const end = useMemo(() => (current ? dayOf(current.end, at.calendar) : null), [current, at.calendar]);
  return (
    <LocaleView at={at} style={style}>
      <CalendarBody
        {...props}
        at={at}
        range
        start={start}
        end={end}
        onPick={(from, to) => setCurrent({
          start: shapeValue(from, timeOf(template?.start), template?.start, template?.start.calendar ?? GREGORIAN),
          end: shapeValue(to, timeOf(template?.end), template?.end, template?.end.calendar ?? GREGORIAN),
        })}
      />
    </LocaleView>
  );
}

const GREGORIAN = new GregorianCalendar();
const firstOf = (date: CalendarDate) => date.set({ day: 1 });

interface BodyProps extends Omit<CalendarSharedProps, "locale" | "calendar" | "style"> {
  at: DateLocale;
  range: boolean;
  start: CalendarDate | null;
  end: CalendarDate | null;
  onPick: (start: CalendarDate, end: CalendarDate) => void;
  allowsNonContiguousRanges?: boolean;
}

interface Paging { page: number; month: CalendarDate; from: { page: number; month: CalendarDate } | null }

function CalendarBody({
  at, range, start, end, onPick, size = "md", invalid = false, minValue, maxValue, isDateUnavailable, isDisabled = false, isReadOnly = false,
  defaultFocusedValue, firstDayOfWeek, weekdayStyle = "narrow", labels: ownLabels, footer, accessibilityLabel, onViewChange, apiRef,
  hideInternalActions = false, allowsNonContiguousRanges = false, ref,
}: BodyProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const sign = useDirection() === "rtl" ? -1 : 1;
  const labels = { ...CALENDAR_LABELS, ...ownLabels };
  const metrics = CALENDAR_SIZES[size];
  const paint = calendarPaint(theme, invalid);
  const { locale, calendar } = at;

  const min = useMemo(() => (minValue ? dayOf(minValue, calendar) : null), [minValue, calendar]);
  const max = useMemo(() => (maxValue ? dayOf(maxValue, calendar) : null), [maxValue, calendar]);
  const today = useMemo(() => todayIn(calendar), [calendar]);

  const [paging, setPaging] = useState<Paging>(() => ({
    page: 0,
    month: firstOf(start ?? clampDay(defaultFocusedValue ? dayOf(defaultFocusedValue, calendar) : today, min, max)),
    from: null,
  }));
  const month = paging.month.calendar.identifier === calendar.identifier ? paging.month : firstOf(dayOf(paging.month, calendar));
  const position = useSharedValue(0);
  const grabbed = useSharedValue(0);
  const [width, setWidth] = useState(0);

  const dropGhost = useCallback(() => setPaging((now) => (now.from ? { ...now, from: null } : now)), []);
  const goTo = useEvent((target: CalendarDate) => {
    const next = firstOf(target);
    if (sameMonth(next, month)) return;
    const by = next.compare(month) > 0 ? 1 : -1;
    const adjacent = sameMonth(month.add({ months: by }), next);
    setPaging({ page: paging.page + by, month: next, from: adjacent ? null : { page: paging.page, month } });
    position.value = springTo(paging.page + by, "settle", reduced);
    if (!adjacent) setTimeout(dropGhost, 450);
  });

  // A value set from outside, by a preset for one, brings its month into view.
  const primary = start ? `${start.calendar.identifier}:${start.era}:${start.year}-${start.month}` : null;
  useEffect(() => {
    if (start) goTo(start);
  // Only a new selection moves the page, not a re-render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primary]);

  const canGoBack = !min || month.compare(min) > 0;
  const canGoOn = !max || month.add({ months: 1 }).compare(max) <= 0;

  /* ── views and their drafts ── */

  const [view, setViewState] = useState<CalendarView>("days");
  const [draftMonth, setDraftMonth] = useState<number | null>(null);
  const [draftYear, setDraftYear] = useState<number | null>(null);
  const viewChanged = useEvent(onViewChange);
  const setView = useCallback((next: CalendarView) => {
    setViewState((now) => {
      if (now !== next) viewChanged(next);
      return next;
    });
    setDraftMonth(null);
    setDraftYear(null);
  }, [viewChanged]);
  const applyMonthDraft = useEvent(() => {
    goTo(clampDay(month.set({ month: draftMonth ?? month.month }), min && firstOf(min), max));
    setView("days");
  });
  const applyYearDraft = useEvent(() => {
    goTo(clampDay(month.set({ year: draftYear ?? month.year }), min && firstOf(min), max));
    setView("days");
  });
  const cancelDraft = useCallback(() => setView("days"), [setView]);
  useImperativeHandle(apiRef as Ref<CalendarHandle> | undefined, () => ({
    getView: () => view,
    setView,
    hasMonthDraft: () => draftMonth !== null,
    hasYearDraft: () => draftYear !== null,
    applyMonthDraft,
    applyYearDraft,
    cancelDraft,
  }), [view, setView, draftMonth, draftYear, applyMonthDraft, applyYearDraft, cancelDraft]);

  /* ── selection ── */

  const [anchor, setAnchor] = useState<CalendarDate | null>(null);
  const [reach, setReach] = useState<CalendarDate | null>(null);
  const painting = useRef(false);
  const justPainted = useRef(false);

  const blocked = useCallback((date: CalendarDate) => !!isDateUnavailable?.(date), [isDateUnavailable]);
  const outside = useCallback((date: CalendarDate) => (!!min && date.compare(min) < 0) || (!!max && date.compare(max) > 0), [min, max]);
  const selectable = (date: CalendarDate) => !isDisabled && !isReadOnly && !outside(date) && !blocked(date);

  /** A range stops before the first day that cannot be booked. */
  const bounded = (from: CalendarDate, to: CalendarDate): CalendarDate => {
    if (allowsNonContiguousRanges || !isDateUnavailable) return to;
    const by = to.compare(from) > 0 ? 1 : -1;
    let last = from;
    for (let day = from.add({ days: by }), guard = 0; day.compare(to) * by <= 0 && guard < 1500; day = day.add({ days: by }), guard++) {
      if (blocked(day)) return last;
      last = day;
    }
    return to;
  };
  const ordered = (a: CalendarDate, b: CalendarDate): [CalendarDate, CalendarDate] => (a.compare(b) <= 0 ? [a, b] : [b, a]);

  const press = (date: CalendarDate) => {
    if (justPainted.current || !selectable(date)) return;
    if (!range) { onPick(date, date); return; }
    if (!anchor) { setAnchor(date); setReach(date); return; }
    const [from, to] = ordered(anchor, bounded(anchor, date));
    setAnchor(null);
    setReach(null);
    onPick(from, to);
  };

  const shownStart = anchor ? ordered(anchor, reach ?? anchor)[0] : start;
  const shownEnd = anchor ? ordered(anchor, reach ?? anchor)[1] : end;

  /* ── a finger held on a day paints a range ── */

  const firstColumn = dayOfWeek(month, locale, firstDayOfWeek);
  const daysInMonth = calendar.getDaysInMonth(month);
  const column = width / 7;
  const rowHeight = metrics.cell + CALENDAR.rowGap;
  const dayAt = (cell: number) => month.set({ day: Math.min(daysInMonth, Math.max(1, cell - firstColumn + 1)) });

  const paintFrom = useEvent((cell: number) => {
    const date = dayAt(cell);
    if (!selectable(date)) return;
    painting.current = justPainted.current = true;
    const keep = start && end && !anchor ? (date.compare(start) === 0 ? end : date.compare(end) === 0 ? start : null) : null;
    setAnchor(keep ?? date);
    setReach(date);
  });
  const paintTo = useEvent((cell: number) => {
    if (!painting.current || !anchor) return;
    const date = bounded(anchor, clampDay(dayAt(cell), min, max));
    setReach((now) => (now && now.compare(date) === 0 ? now : date));
  });
  const paintEnd = useEvent((keep: boolean) => {
    if (!painting.current) return;
    painting.current = false;
    setTimeout(() => { justPainted.current = false; }, 80);
    const from = anchor, to = reach;
    setAnchor(null);
    setReach(null);
    if (keep && from && to) onPick(...ordered(from, to));
  });

  const over = useSharedValue(-1);
  const paintGesture = usePanGesture({
    enabled: range && !isDisabled && !isReadOnly && view === "days" && width > 0,
    activateAfterLongPress: CALENDAR.holdToDrag,
    onActivate: (event) => {
      "worklet";
      const across = Math.min(6, Math.max(0, Math.floor(event.x / column)));
      over.value = Math.min(CALENDAR.rows - 1, Math.max(0, Math.floor(event.y / rowHeight))) * 7 + (sign < 0 ? 6 - across : across);
      scheduleOnRN(paintFrom, over.value);
    },
    onUpdate: (event) => {
      "worklet";
      const across = Math.min(6, Math.max(0, Math.floor(event.x / column)));
      const cell = Math.min(CALENDAR.rows - 1, Math.max(0, Math.floor(event.y / rowHeight))) * 7 + (sign < 0 ? 6 - across : across);
      if (cell === over.value) return;
      over.value = cell;
      scheduleOnRN(paintTo, cell);
    },
    onFinalize: (event) => {
      "worklet";
      if (over.value < 0) return;
      over.value = -1;
      scheduleOnRN(paintEnd, !event.canceled);
    },
  });

  /* ── months follow the finger ── */

  const turn = useEvent((by: number) => {
    setPaging({ page: paging.page + by, month: month.add({ months: by }), from: null });
  });
  const page = paging.page;
  const swipe = usePanGesture({
    enabled: view === "days" && width > 0 && !isDisabled,
    activeOffsetX: [-12, 12],
    failOffsetY: [-12, 12],
    onActivate: () => {
      "worklet";
      cancelAnimation(position);
      grabbed.value = position.value;
      scheduleOnRN(dropGhost);
    },
    onUpdate: (event) => {
      "worklet";
      const wanted = grabbed.value - (event.translationX / width) * sign;
      const kept = Math.min(page + (canGoOn ? 1 : 0), Math.max(page - (canGoBack ? 1 : 0), wanted));
      position.value = kept + rubberBand(wanted - kept, 0.18);
    },
    onDeactivate: (event) => {
      "worklet";
      const speed = (-event.velocityX / width) * sign, moved = position.value - page;
      const flick = CALENDAR.flick / width;
      const by = (moved > CALENDAR.turnAt || (speed > flick && moved > 0)) && canGoOn ? 1
        : (moved < -CALENDAR.turnAt || (speed < -flick && moved < 0)) && canGoBack ? -1 : 0;
      position.value = springTo(page + by, "settle", reduced, speed);
      if (by) scheduleOnRN(turn, by);
    },
  });
  const strip = useAnimatedStyle(() => ({ transform: [{ translateX: -position.value * width * sign }] }));

  /* ── drawing ── */

  const columns = useMemo(() => weekColumns(month, locale, firstDayOfWeek), [month, locale, firstDayOfWeek]);
  const gridHeight = CALENDAR.rows * rowHeight;
  const pages = [
    { page: page - 1, month: paging.from?.page === page - 1 ? paging.from.month : month.subtract({ months: 1 }) },
    { page, month },
    { page: page + 1, month: paging.from?.page === page + 1 ? paging.from.month : month.add({ months: 1 }) },
  ];
  const monthsInYear = calendar.getMonthsInYear(month);
  const monthValues = useMemo(() => Array.from({ length: monthsInYear }, (_, index) => index + 1), [monthsInYear]);
  const yearValues = useMemo(() => {
    const now = today.year;
    const gregorian = calendar.identifier === "gregory";
    const low = min ? min.year : Math.min(gregorian ? 1990 : Math.max(1, now - 36), month.year);
    const high = max ? max.year : Math.max(now + 20, month.year);
    return Array.from({ length: Math.max(1, high - low + 1) }, (_, index) => low + index);
  }, [today, calendar, min, max, month.year]);
  const monthText = useCallback((value: number) => monthName(month.set({ month: value }), locale), [month, locale]);
  const yearText = useCallback((value: number) => formatNumber(value, locale), [locale]);
  const headingStyle = [theme.type(metrics.heading, "semibold"), { color: theme.color.text }];
  const inDays = view === "days";

  const grid = (shown: CalendarDate, live: boolean) => (
    <MonthGrid
      month={shown}
      live={live}
      locale={locale}
      firstDayOfWeek={firstDayOfWeek}
      theme={theme}
      paint={paint}
      cell={metrics.cell}
      text={theme.type(metrics.text)}
      today={today}
      start={shownStart}
      end={shownEnd}
      range={range}
      pending={!!anchor}
      blocked={blocked}
      outside={outside}
      disabled={isDisabled}
      labels={labels}
      onPress={press}
    />
  );

  return (
    <View
      ref={ref}
      accessibilityLabel={accessibilityLabel}
      onLayout={(event: LayoutChangeEvent) => setWidth(Math.round(event.nativeEvent.layout.width))}
      style={[styles.root, { maxWidth: 7 * CALENDAR.maxColumn, gap: theme.spacing.clusterGap }, isDisabled ? { opacity: theme.opacity.disabled } : null]}
    >
      <View style={styles.header}>
        <NavButton label={labels.previousMonth} icon={IconChevronLeft} size={metrics.nav} hidden={!inDays} disabled={!canGoBack || isDisabled} onPress={() => goTo(month.subtract({ months: 1 }))} />
        <View accessibilityLiveRegion="polite" style={[styles.heading, { gap: theme.space[1] }]}>
          <HeadingButton
            label={`${labels.chooseMonth}, ${monthName(month, locale)}`}
            open={view === "months"}
            disabled={isDisabled}
            onPress={() => setView(view === "months" ? "days" : "months")}
          >
            <RollingText value={monthName(month, locale)} order={month.year * 100 + month.month} style={headingStyle} />
          </HeadingButton>
          <HeadingButton
            label={`${labels.chooseYear}, ${formatNumber(month.year, locale)}`}
            open={view === "years"}
            disabled={isDisabled}
            onPress={() => setView(view === "years" ? "days" : "years")}
          >
            <RollingText value={formatNumber(month.year, locale)} order={month.year} style={headingStyle} />
          </HeadingButton>
        </View>
        <NavButton label={labels.nextMonth} icon={IconChevronRight} size={metrics.nav} hidden={!inDays} disabled={!canGoOn || isDisabled} onPress={() => goTo(month.add({ months: 1 }))} />
      </View>

      {inDays ? (
        <Appear key="days">
          <View style={styles.week}>
            {columns.map((day) => (
              <View key={day} style={styles.column} accessible accessibilityLabel={weekdayName(day, locale, "long")}>
                <BaseText numberOfLines={1} style={[theme.type("xs", "medium"), { color: theme.color.textMuted }]}>{weekdayName(day, locale, weekdayStyle)}</BaseText>
              </View>
            ))}
          </View>
          <GestureDetector gesture={swipe} touchAction="pan-y">
            <View {...directionProps("ltr")} style={[styles.pager, LTR, { height: gridHeight }]}>
              {width > 0 ? (
                <Animated.View style={[StyleSheet.absoluteFill, strip]}>
                  {pages.map((entry) => {
                    const live = entry.page === page;
                    return (
                      <View
                        key={entry.page}
                        pointerEvents={live ? "auto" : "none"}
                        importantForAccessibility={live ? "auto" : "no-hide-descendants"}
                        aria-hidden={live ? undefined : true}
                        {...directionProps(sign < 0 ? "rtl" : "ltr")}
                        style={[styles.page, { width, left: entry.page * width * sign, direction: sign < 0 ? "rtl" : "ltr" }]}
                      >
                        {live && range ? <GestureDetector gesture={paintGesture} touchAction="pan-y"><View>{grid(entry.month, true)}</View></GestureDetector> : grid(entry.month, live)}
                      </View>
                    );
                  })}
                </Animated.View>
              ) : (
                // Before the first layout there is nothing to slide, so the month is simply there.
                <View {...directionProps(sign < 0 ? "rtl" : "ltr")} style={{ direction: sign < 0 ? "rtl" : "ltr" }}>{grid(month, true)}</View>
              )}
            </View>
          </GestureDetector>
        </Appear>
      ) : (
        <Appear key={view} style={[styles.wheels, { minHeight: gridHeight + theme.type("xs").lineHeight, gap: theme.spacing.stackGap }]}>
          {view === "months" ? (
            <ScrollWheel label={labels.month} variant="year" showHeader={false} values={monthValues} value={draftMonth ?? month.month} formatValue={monthText} onChange={setDraftMonth} />
          ) : (
            <ScrollWheel label={labels.year} variant="year" showHeader={false} values={yearValues} value={draftYear ?? month.year} formatValue={yearText} onChange={setDraftYear} />
          )}
          {hideInternalActions ? null : (
            <View style={[styles.actions, { gap: theme.spacing.clusterGap }]}>
              <Button variant="ghost" color="contrast" size="sm" style={styles.action} onPress={cancelDraft}>{labels.cancel}</Button>
              <Button variant="soft" size="sm" style={styles.action} onPress={view === "months" ? applyMonthDraft : applyYearDraft}>{view === "months" ? labels.changeMonth : labels.changeYear}</Button>
            </View>
          )}
        </Appear>
      )}

      {footer ? <View>{footer}</View> : null}
    </View>
  );
}

/* ── parts ── */

function NavButton({ label, icon, size, hidden, disabled, onPress }: { label: string; icon: typeof IconChevronLeft; size: number; hidden: boolean; disabled: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || hidden}
      aria-hidden={hidden || undefined}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      scale="icon"
      radius={theme.radius.controlAction}
      onPress={onPress}
      style={(state) => [
        styles.nav,
        { width: theme.size.xs, height: theme.size.xs, backgroundColor: state.pressed || state.hovered ? theme.color.bgMuted : "transparent" },
        hidden ? styles.unseen : disabled ? { opacity: theme.opacity.disabled } : null,
      ]}
    >
      <Icon icon={icon} size={size} color="default" directional />
    </Pressable>
  );
}

function HeadingButton({ label, open, disabled, onPress, children }: { label: string; open: boolean; disabled: boolean; onPress: () => void; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: open }}
      disabled={disabled}
      scale="control"
      radius={theme.radius.controlAction}
      onPress={onPress}
      style={(state) => ({
        paddingHorizontal: theme.space[2],
        paddingVertical: theme.space[1],
        backgroundColor: open ? theme.color.bgMuted : state.pressed || state.hovered ? theme.color.bgMuted : "transparent",
      })}
    >
      {children}
    </Pressable>
  );
}

/** The old words leave upward and the new ones arrive from below, or the other way when going back. */
function RollingText({ value, order, style }: { value: string; order: number; style: StyleProp<TextStyle> }) {
  const reduced = useReducedMotion();
  const [leaving, setLeaving] = useState<{ text: string; way: 1 | -1 } | null>(null);
  const last = useRef({ value, order });
  const travel = useSharedValue(1);
  const shown = useSharedValue(1);
  const height = StyleSheet.flatten(style)?.lineHeight ?? 20;

  useLayoutEffect(() => {
    const before = last.current;
    if (before.value === value) return;
    last.current = { value, order };
    if (reduced) return;
    setLeaving({ text: before.value, way: order < before.order ? -1 : 1 });
    travel.value = 0;
    shown.value = 0;
    travel.value = springTo(1, "slide");
    shown.value = fadeTo(1, "normal");
    const timer = setTimeout(() => setLeaving(null), 320);
    return () => clearTimeout(timer);
  }, [value, order, reduced, travel, shown]);

  const way = leaving?.way ?? 1;
  const arriving = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: (1 - travel.value) * height * 0.7 * way }] }));
  const going = useAnimatedStyle(() => ({ opacity: 1 - shown.value, transform: [{ translateY: -travel.value * height * 0.7 * way }] }));
  return (
    <View>
      {leaving ? (
        <Animated.View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.leaving, going]}>
          <BaseText numberOfLines={1} style={style}>{leaving.text}</BaseText>
        </Animated.View>
      ) : null}
      <Animated.View style={arriving}><BaseText numberOfLines={1} style={style}>{value}</BaseText></Animated.View>
    </View>
  );
}

function Appear({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const shown = useSharedValue(0);
  useEffect(() => { shown.value = fadeTo(1, "normal"); }, [shown]);
  const fade = useAnimatedStyle(() => ({ opacity: shown.value }));
  return <Animated.View style={[style, fade]}>{children}</Animated.View>;
}

interface GridProps {
  month: CalendarDate;
  /** The page under the finger. The pages beside it are pictures of their month. */
  live: boolean;
  locale: string;
  firstDayOfWeek?: FirstDay;
  theme: Theme;
  paint: CalendarPaint;
  cell: number;
  text: TextStyle;
  today: CalendarDate;
  start: CalendarDate | null;
  end: CalendarDate | null;
  range: boolean;
  /** One end of a range is chosen and the other is not yet. */
  pending: boolean;
  blocked: (date: CalendarDate) => boolean;
  outside: (date: CalendarDate) => boolean;
  disabled: boolean;
  labels: CalendarLabels;
  onPress: (date: CalendarDate) => void;
}

function MonthGrid({ month, live, locale, firstDayOfWeek, theme, paint, cell, text, today, start, end, range, pending, blocked, outside, disabled, labels, onPress }: GridProps) {
  // A day that is already selected when its page arrives does not pop in again.
  const armed = useRef(false);
  useEffect(() => { armed.current = live; }, [live]);
  const lead = dayOfWeek(month, locale, firstDayOfWeek);
  const days = month.calendar.getDaysInMonth(month);
  const radius = Math.min(theme.radius.dateCell, cell / 2);
  const rows: ReactNode[] = [];

  for (let row = 0; row < CALENDAR.rows; row++) {
    const cells: ReactNode[] = [];
    for (let across = 0; across < 7; across++) {
      const number = row * 7 + across - lead + 1;
      if (number < 1 || number > days) { cells.push(<View key={across} style={styles.column} />); continue; }
      const date = month.set({ day: number });
      const isStart = !!start && date.compare(start) === 0, isEnd = !!end && date.compare(end) === 0;
      const chosen = isStart || isEnd;
      const between = range && !!start && !!end && date.compare(start) > 0 && date.compare(end) < 0;
      const single = !range || !start || !end || start.compare(end) === 0;
      const isToday = date.compare(today) === 0;
      const unavailable = blocked(date);
      const off = disabled || unavailable || outside(date);
      const band = between || (chosen && !single);
      const ink = chosen ? paint.onSolid : off ? theme.color.textDisabled : theme.color.text;
      const body = (pressed: boolean) => (
        <>
          {band ? (
            <View
              pointerEvents="none"
              style={[
                styles.band,
                { height: cell, backgroundColor: paint.band },
                isStart ? styles.fromMiddle : isEnd ? styles.toMiddle : null,
                between && (across === 0 || number === 1) ? { borderTopStartRadius: radius, borderBottomStartRadius: radius } : null,
                between && (across === 6 || number === days) ? { borderTopEndRadius: radius, borderBottomEndRadius: radius } : null,
              ]}
            />
          ) : null}
          <View
            style={[
              styles.day,
              { width: cell, height: cell, borderRadius: radius },
              pressed && !chosen ? { backgroundColor: between ? theme.color.primaryBgActive : theme.color.bgMuted } : null,
              isToday && !chosen ? { borderWidth: CALENDAR.todayRing, borderColor: paint.today } : null,
            ]}
          >
            {chosen ? <Fill color={paint.solid} radius={radius} enter={armed.current} /> : null}
            <BaseText
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
              style={[text, styles.figure, { color: ink, fontWeight: chosen || isToday ? "600" : text.fontWeight }, unavailable ? styles.struck : null]}
            >
              {formatNumber(number, locale)}
            </BaseText>
          </View>
        </>
      );
      if (!live) { cells.push(<View key={across} style={[styles.column, { height: cell }]}>{body(false)}</View>); continue; }
      const said = [
        spokenDate(date, locale),
        isToday ? labels.today : null,
        unavailable ? labels.unavailable : null,
        range && chosen && !single ? (isStart ? labels.rangeStart : labels.rangeEnd) : null,
      ].filter(Boolean).join(", ");
      cells.push(
        <Pressable
          key={across}
          accessibilityRole="button"
          accessibilityLabel={said}
          accessibilityHint={pending ? labels.chooseEnd : undefined}
          accessibilityState={{ selected: chosen || between, disabled: off }}
          disabled={off}
          ring={paint.ring}
          ringInset
          radius={radius}
          hitSlop={0}
          onPress={() => onPress(date)}
          style={[styles.column, { height: cell }]}
        >
          {(state) => body(state.pressed || state.hovered)}
        </Pressable>,
      );
    }
    rows.push(<View key={row} style={[styles.week, { marginBottom: CALENDAR.rowGap }]}>{cells}</View>);
  }
  return <View>{rows}</View>;
}

function Fill({ color, radius, enter }: { color: string; radius: number; enter: boolean }) {
  const reduced = useReducedMotion();
  const grown = useSharedValue(enter && !reduced ? 0.6 : 1);
  useEffect(() => { grown.value = springTo(1, "bud", reduced); }, [grown, reduced]);
  const growing = useAnimatedStyle(() => ({ transform: [{ scale: grown.value }] }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: color, borderRadius: radius }, growing]} />;
}

// Pages are placed from the physical left, then each one lays its days out in the reading direction.
const LTR = { direction: "ltr" } as const;

const styles = StyleSheet.create({
  root: { alignSelf: "stretch", width: "100%" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 1 },
  nav: { alignItems: "center", justifyContent: "center" },
  unseen: { opacity: 0 },
  week: { flexDirection: "row" },
  column: { flex: 1, alignItems: "center", justifyContent: "center" },
  pager: { overflow: "hidden" },
  page: { position: "absolute", top: 0 },
  wheels: { justifyContent: "center" },
  actions: { flexDirection: "row", justifyContent: "flex-end" },
  action: { flexGrow: 1 },
  band: { position: "absolute", start: 0, end: 0 },
  fromMiddle: { start: "50%" },
  toMiddle: { end: "50%" },
  day: { alignItems: "center", justifyContent: "center" },
  figure: { fontVariant: ["tabular-nums"], textAlign: "center" },
  struck: { textDecorationLine: "line-through" },
  leaving: { position: "absolute", top: 0, start: 0 },
});
