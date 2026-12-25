import type { ReactNode } from "react";
import type { SharedValue } from "react-native-reanimated";
import type { IconComponent } from "@virtari-packages/native-icons";
import type { InputHandlers } from "./BlockInput";
import type { EditorLabels } from "./labels";
import type { EditorBlock, EditorDecoration, EditorSelection, EditorTableAction } from "@virtari-packages/native-editor-document";

export interface EditorBlockRenderProps {
  block: EditorBlock;
  editable: boolean;
  /** Changes the block's `data`, or any other field of it. */
  update: (fields: Partial<Omit<EditorBlock, "id" | "type">>) => void;
  remove: () => void;
}

/**
 * How an app draws a block of its own. Give `label` to offer it in the block list; `create` makes the fields of a new one.
 * An entry named `video`, `math`, `file`, `toc`, `tabs`, `steps` or `carousel` draws that built-in block instead of the editor,
 * which is how an app brings a real player or a typesetter.
 */
export interface EditorBlockRenderer {
  render: (props: EditorBlockRenderProps) => ReactNode;
  label?: string;
  icon?: IconComponent;
  /** Resolve with nothing to cancel. */
  create?: () => Partial<EditorBlock> | null | undefined | Promise<Partial<EditorBlock> | null | undefined>;
}

export interface BlockHandlers extends InputHandlers {
  check: (id: string) => void;
  /** Opens or closes a toggle. */
  fold: (id: string) => void;
  remove: (id: string) => void;
  patch: (id: string, fields: Partial<EditorBlock>) => void;
  table: (id: string, action: EditorTableAction, row: number, column: number) => void;
  layout: (id: string, y: number, height: number) => void;
  dragStart: () => void;
  /** -1 scrolls up, 1 down, 0 stops. */
  dragScroll: (direction: number) => void;
  dragEnd: (from: number, to: number) => void;
  step: (id: string, by: number) => void;
  /** Chooses a block, starting block selection when it is off. */
  pick: (id: string) => void;
  link: (href: string) => void;
  comment: (id: string) => void;
  /** Scrolls to a block, for a table of contents. */
  jump: (id: string) => void;
}

export interface DragState {
  from: SharedValue<number>;
  to: SharedValue<number>;
  y: SharedValue<number>;
  /** How far the page has scrolled under the finger since the drag began. */
  scrolled: SharedValue<number>;
  /** Top and bottom of the scroll view in the window, or -1 when there is none. */
  top: SharedValue<number>;
  bottom: SharedValue<number>;
  rows: SharedValue<Array<{ y: number; h: number }>>;
}

/** What every row shares. One object, so a row that did not change is not drawn again. */
export interface RowShared {
  editable: boolean;
  draggable: boolean;
  guard: boolean;
  rtl: boolean;
  headingLevel: number;
  labels: EditorLabels;
  drag: DragState;
  on: BlockHandlers;
  renderBlock?: Record<string, EditorBlockRenderer>;
  /** Ids of the open comment threads. */
  comments?: ReadonlySet<string>;
}

export interface EditorBlockRowProps {
  block: EditorBlock;
  /** Place among the rows that are shown. */
  index: number;
  /** The last row that is shown. */
  last: boolean;
  ordinal: number;
  previous: EditorBlock["type"] | undefined;
  placeholder?: string;
  forced?: { key: string } & EditorSelection;
  resync?: { key: string; n: number };
  /** Search matches in this block, by unit key. */
  found?: ReadonlyMap<string, EditorDecoration[]>;
  /** Set for a row of an accordion: `FRAME` flags, plus the indent the accordion stands at. */
  frame?: number;
  /** Block selection is on. */
  selecting: boolean;
  selected: boolean;
  shared: RowShared;
}
