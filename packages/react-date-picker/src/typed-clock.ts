import { useRef, useState, type RefObject } from "react";
import { useLayoutEffect } from "@virtari-packages/primitives/use-layout-effect";
import type { DateFieldState, DateSegment } from "@react-stately/datepicker";
import { resolveTypedClock } from "./typed-clock-value";

type ClockPart = "hour" | "minute";
type SegmentEdit = { type: DateSegment["type"]; value: number | null };

interface TypedClock {
  before: DateFieldState["value"];
  previousParts: SegmentEdit[];
  part: ClockPart;
  hour: string;
  minute: string;
  hasSuffix?: boolean;
}

function clockPart(type: string | undefined): type is ClockPart {
  return type === "hour" || type === "minute";
}

/**
 * Extends React Aria's segmented number entry with clock separators and
 * English AM/PM suffixes. Capture beforeinput before useDateSegment consumes
 * it, and keydown for suffixes typed after focus advances to the picker button
 * (or the next field in a range).
 */
export function useTypedClock(
  state: DateFieldState,
  fieldRef: RefObject<HTMLDivElement | null>,
  groupRef = fieldRef,
) {
  const typed = useRef<TypedClock | null>(null);
  const [edits, setEdits] = useState<SegmentEdit[]>([]);

  // An incomplete field has no DateValue yet. Fill its individual segments
  // through React Stately, keeping any partial date and the placeholder's
  // calendar/time zone. Each edit must use the state from the preceding render.
  useLayoutEffect(() => {
    if (!edits.length) return;
    const [edit, ...rest] = edits;
    setEdits(rest);
    if (state.isDisabled || state.isReadOnly) return;
    if (edit.value === null) state.clearSegment(edit.type);
    else state.setSegment(edit.type, edit.value);
  });

  useLayoutEffect(() => {
    const field = fieldRef.current;
    const group = groupRef.current;
    const hourSegment = state.segments.find(segment => segment.type === "hour");
    const forget = () => { typed.current = null; };
    if (!field || !group || !hourSegment || state.isDisabled || state.isReadOnly ||
        !field.querySelector('[data-type="hour"][contenteditable="true"]')) {
      forget();
      return;
    }

    const partOf = (target: EventTarget | null) => {
      const part = target instanceof Element ? target.closest<HTMLElement>("[data-type]") : null;
      return part && field.contains(part) ? part.dataset.type : undefined;
    };
    const focusMinute = () => field.querySelector<HTMLElement>('[data-type="minute"][contenteditable="true"]')?.focus();
    const digitOf = (word: string) => {
      if (/^\d$/.test(word)) return word;
      if (!/^\p{Nd}$/u.test(word)) return undefined;
      const numberFormat = new Intl.NumberFormat(state.dateFormatter.resolvedOptions().locale, { useGrouping: false });
      const digit = Array.from({ length: 10 }, (_, index) => index).find(index => numberFormat.format(index) === word);
      return digit === undefined ? undefined : String(digit);
    };

    const say = (word: string) => {
      const last = typed.current;
      if (!last) return;
      const clock = last.part === "minute" && !last.minute
        ? null : resolveTypedClock(last.hour, last.minute, word);
      if (!clock) {
        if (last.before || state.value) state.setValue(last.before);
        else setEdits(last.previousParts);
        forget();
        return;
      }

      last.hasSuffix = true;
      if (state.value && "hour" in state.value) {
        if (state.value.hour !== clock.hour || state.value.minute !== clock.minute) {
          state.setValue(state.value.set(clock));
        }
      } else {
        const hour12 = state.segments.some(segment => segment.type === "dayPeriod");
        const parts: SegmentEdit[] = [
          { type: "dayPeriod", value: clock.hour >= 12 ? 1 : 0 },
          { type: "hour", value: hour12 ? (clock.hour % 12 || (hourSegment.minValue === 0 ? 0 : 12)) : clock.hour },
          { type: "minute", value: clock.minute },
        ];
        if (state.segments.some(segment => segment.type === "second" && segment.isPlaceholder)) {
          parts.push({ type: "second", value: 0 });
        }
        setEdits(parts.filter(edit => state.segments.some(segment => segment.type === edit.type)));
      }
    };

    const press = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      const { key } = event;
      const type = partOf(event.target);
      if (key === "Backspace" || key === "Delete") {
        const last = typed.current;
        if (last && !last.hasSuffix && clockPart(type) && last.part === type) {
          last[type] = last[type].slice(0, -1);
        } else forget();
        return;
      }
      if (key.startsWith("Arrow") || ["Home", "End", "PageUp", "PageDown", "Escape", "Enter"].includes(key) ||
          (key === "Tab" && (event.shiftKey || type !== "hour"))) {
        forget();
      }
      if (!typed.current || event.defaultPrevented) return;
      if (/^[ap]$/i.test(key)) {
        event.preventDefault();
        say(key);
        // Reset React Aria's hour digit buffer by moving to the minute.
        if (type === "hour") focusMinute();
      } else if (key === " " && !type) {
        // Auto-advance can land on the picker button before the suffix.
        event.preventDefault();
      }
    };

    const write = (event: InputEvent) => {
      if (event.defaultPrevented || event.isComposing || event.inputType !== "insertText" || !event.data) return;
      const word = event.data;
      const type = partOf(event.target);
      const digit = digitOf(word);
      if (digit !== undefined) {
        if (!clockPart(type)) {
          forget();
          return;
        }
        const last = typed.current?.hasSuffix ? null : typed.current;
        typed.current = {
          before: last ? last.before : state.value,
          previousParts: last?.previousParts ?? state.segments
            .filter(part => clockPart(part.type) || part.type === "dayPeriod")
            .map(part => ({ type: part.type, value: part.isPlaceholder ? null : part.value ?? null })),
          part: type,
          hour: type === "hour"
            ? (last?.part === "hour" ? last.hour + digit : digit)
            : last?.hour ?? (hourSegment.isPlaceholder ? "" : String(hourSegment.value ?? "")),
          minute: type === "minute" ? (last?.part === "minute" ? last.minute + digit : digit) : "",
        };
        return;
      }
      if (!typed.current) return;
      if (type === "hour" && /^[:. ]$/.test(word)) {
        event.preventDefault();
        focusMinute();
      } else if (/^[ap]$/i.test(word)) {
        // Also handle text entry without a physical keyboard.
        event.preventDefault();
        event.stopPropagation();
        say(word);
        if (type === "hour") focusMinute();
      }
    };

    const leave = (event: FocusEvent) => {
      if (!group.contains(event.relatedTarget as Node | null)) forget();
    };
    group.addEventListener("beforeinput", write, true);
    group.addEventListener("keydown", press, true);
    group.addEventListener("pointerdown", forget, true);
    group.addEventListener("focusout", leave);
    return () => {
      group.removeEventListener("beforeinput", write, true);
      group.removeEventListener("keydown", press, true);
      group.removeEventListener("pointerdown", forget, true);
      group.removeEventListener("focusout", leave);
    };
  });
}
