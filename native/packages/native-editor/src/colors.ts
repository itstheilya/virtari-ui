/* Colors of text and highlights. A document stores a key, the theme decides what the key looks like, so it reads in light and dark. */
import type { Theme } from "@virtari-packages/native-core";
import { readColor } from "@virtari-packages/native-editor-document";

export { COLOR_KEYS, readColor } from "@virtari-packages/native-editor-document";

/** The ink for a stored text color. */
export function textColor(theme: Theme, value: string | undefined): string | undefined {
  const { color } = theme;
  switch (value) {
    case undefined: case "": return undefined;
    case "gray": return color.textMuted;
    case "red": return color.dangerText;
    case "yellow": return color.warningText;
    case "green": return color.successText;
    case "blue": return color.infoText;
    case "accent": return color.accentText;
    case "primary": return color.primaryText;
    default: return readColor(value);
  }
}

/** The fill for a stored highlight color. */
export function highlightColor(theme: Theme, value: string | undefined): string | undefined {
  const { color } = theme;
  switch (value) {
    case undefined: case "": return undefined;
    case "gray": return color.bgMuted;
    // One step stronger than a status fill, the step the web editors store for the same key.
    case "red": return color.dangerBgHover;
    case "yellow": return color.warningBgHover;
    case "green": return color.successBgHover;
    case "blue": return color.infoBgHover;
    case "accent": return color.accentBgHover;
    case "primary": return color.primaryBgHover;
    default: { const custom = readColor(value); return custom ?? undefined; }
  }
}
