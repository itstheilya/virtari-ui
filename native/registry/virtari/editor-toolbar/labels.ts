/** Every word the bar says by itself. Pass `labels` to translate them. */
export interface EditorToolbarLabels {
  /** Name of the bar. */
  toolbar: string;
  hideKeyboard: string;
  /** Closes the open panel. */
  close: string;
  /** The button at the end of a row that holds more tools than fit. It scrolls on. */
  more: string;
  /** The same at the start, once the row has been scrolled. */
  back: string;
  /** Name of the list that opens while typing `/` or `@`, unless `suggestionsLabel` is set. */
  suggestions: string;
  /** Spoken when the list changes. `{count}` is replaced with the number of rows. */
  suggestionsCount: string;
}

export const EDITOR_TOOLBAR_LABELS: EditorToolbarLabels = {
  toolbar: "Formatting",
  hideKeyboard: "Hide keyboard",
  close: "Close",
  more: "More tools",
  back: "Previous tools",
  suggestions: "Suggestions",
  suggestionsCount: "{count} suggestions",
};

export interface ToolbarLinkLabels {
  address: string;
  /** Name of the second field, shown when `text` is given. */
  text: string;
  apply: string;
  remove: string;
  cancel: string;
  /** Said and shown when the address cannot be used. */
  invalid: string;
}

export const TOOLBAR_LINK_LABELS: ToolbarLinkLabels = {
  address: "Link address",
  text: "Link text",
  apply: "Apply link",
  remove: "Remove link",
  cancel: "Cancel",
  invalid: "Enter a web, mail or phone address",
};
