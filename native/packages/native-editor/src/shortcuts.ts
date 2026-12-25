/* Hardware keyboard shortcuts, as on the web editor. */
import type { EditorBlockType, EditorToggleMark } from "@virtari-packages/native-editor-document";

export interface KeyInfo { key: string; code?: string; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean }

export type EditorShortcut =
  | { do: "mark"; mark: EditorToggleMark }
  | { do: "block"; block: EditorBlockType }
  | { do: "link" | "undo" | "redo" | "find" | "indent" | "outdent" };

const HEADINGS: EditorBlockType[] = ["paragraph", "h1", "h2", "h3", "h4", "h5", "h6"];

/** What a key press with Cmd or Ctrl asks for, or null. */
export function shortcutOf({ key, code, metaKey, ctrlKey, shiftKey, altKey }: KeyInfo): EditorShortcut | null {
  if (!metaKey && !ctrlKey) return null;
  // With Alt held a Mac reports the symbol the key types, so the digit is read from the key's place.
  const digit = /^Digit(\d)$/.exec(code ?? "")?.[1] ?? (/^\d$/.test(key) ? key : undefined);
  const letter = key.toLowerCase();
  if (altKey) return digit !== undefined && Number(digit) <= 6 ? { do: "block", block: HEADINGS[Number(digit)]! } : null;
  if (shiftKey) {
    if (letter === "z") return { do: "redo" };
    if (letter === "x" || letter === "s") return { do: "mark", mark: "strike" };
    if (digit === "7") return { do: "block", block: "number" };
    if (digit === "8") return { do: "block", block: "bullet" };
    if (digit === "9") return { do: "block", block: "check" };
    if (letter === "b" || letter === ">" || letter === ".") return { do: "block", block: "quote" };
    return null;
  }
  switch (letter) {
    case "b": return { do: "mark", mark: "bold" };
    case "i": return { do: "mark", mark: "italic" };
    case "u": return { do: "mark", mark: "underline" };
    case "e": return { do: "mark", mark: "code" };
    case "k": return { do: "link" };
    case "z": return { do: "undo" };
    case "y": return { do: "redo" };
    case "f": return { do: "find" };
    case "]": return { do: "indent" };
    case "[": return { do: "outdent" };
    default: return null;
  }
}
