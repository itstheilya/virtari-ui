import type { Intent, Theme } from "@virtari-packages/native-core";

/** Height of a virtualized view that is given none. A list needs an end to know which rows are on screen. */
export const VIRTUAL_HEIGHT = 480;
/** `viewMode="auto"` draws cards while the space is narrower than this. */
export const NARROW = 480;

/** Cards stand side by side while each keeps at least this width. */
export const CARD_WIDTH = 260;
/** Points between the finger and the name that travels with it. */
export const DRAG_LIFT = 64;
/** How long a heading is held before it can be moved. */
export const HOLD = 350;
export const DROP_LINE = 3;
export const CHECKBOX = 20;
export const RESIZE_HANDLE = 28;
export const RESIZE_STEP = 16;
export const SWIPE_ACTION = 76;
/** Points a row can be pulled past its actions. */
export const SWIPE_GIVE = 40;
export const SKELETON_ROWS = 6;
export const SKELETON_WIDTHS = [0.72, 0.5, 0.62, 0.84, 0.56] as const;

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";
/** Status ink is the text step, which reads at 4.5:1 on its own tint and on the row. */
export function statusColors({ color }: Theme, tone: StatusTone) {
  return tone === "neutral" ? { ink: color.textMuted, tint: color.neutralBg } : { ink: color[`${tone}Text`], tint: color[`${tone}Bg`] };
}

export type ActionColor = Intent | "neutral";
export function actionColors({ color }: Theme, name: ActionColor) {
  return name === "neutral"
    ? { fill: color.neutralBg, pressed: color.surfaceActive, ink: color.text }
    : { fill: color[`${name}Solid`], pressed: color[`${name}SolidActive`], ink: color[`on${name[0]!.toUpperCase()}${name.slice(1)}` as "onPrimary"] };
}
