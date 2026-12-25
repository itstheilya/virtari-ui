import type { MouseEvent, TouchEvent } from "react";
import { MouseSensor, TouchSensor } from "@dnd-kit/core";

/* Controls inside a header, a card or a list item keep their own clicks. The
 * sort trigger is the exception: it covers the whole header, and a press that
 * travels is a drag, not a click. */
const CONTROL =
  "button, a, input, select, textarea, label, [role='menuitem'], [role='combobox'], [role='switch'], [contenteditable='true'], [data-no-drag]";

function startsDrag(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const control = target.closest(CONTROL);
  return !control || control.matches("[data-drag-handle], .vds-data-table-sort-trigger");
}

const onHandle = (target: EventTarget | null) =>
  target instanceof Element && target.closest("[data-drag-handle]") !== null;

export class DataTableMouseSensor extends MouseSensor {
  static activators = [
    {
      eventName: "onMouseDown" as const,
      handler: ({ nativeEvent }: MouseEvent) =>
        nativeEvent.button === 0 && startsDrag(nativeEvent.target),
    },
  ];
}

/** A finger on a handle can only mean a move, so it starts at once. */
export class DataTableHandleTouchSensor extends TouchSensor {
  static activators = [
    {
      eventName: "onTouchStart" as const,
      handler: ({ nativeEvent }: TouchEvent) =>
        nativeEvent.touches.length === 1 && onHandle(nativeEvent.target),
    },
  ];
}

/** Anywhere else it may be a scroll: a short hold tells them apart. */
export class DataTableTouchSensor extends TouchSensor {
  static activators = [
    {
      eventName: "onTouchStart" as const,
      handler: ({ nativeEvent }: TouchEvent) =>
        nativeEvent.touches.length === 1 &&
        !onHandle(nativeEvent.target) &&
        startsDrag(nativeEvent.target),
    },
  ];
}
