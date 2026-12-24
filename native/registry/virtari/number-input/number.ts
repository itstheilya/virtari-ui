export interface NumberSymbols {
  /** Code point of the digit zero. */
  zero: number;
  decimal: string;
  /** False when no locale was given, so a comma from the phone's keypad still counts as a decimal mark. */
  known: boolean;
}

const LATIN = 0x30, ARABIC = 0x0660, PERSIAN = 0x06f0;

export function numberSymbols(locale?: string): NumberSymbols {
  const plain = { zero: LATIN, decimal: ".", known: false };
  if (!locale) return plain;
  try {
    const sample = [...new Intl.NumberFormat(locale, { useGrouping: false }).format(1.5)];
    return { zero: sample[0]!.codePointAt(0)! - 1, decimal: sample.slice(1, -1).join("") || ".", known: true };
  } catch {
    return plain;
  }
}

/** Shows an ASCII draft such as `-1.5` in the locale's digits. */
export const localize = (draft: string, { zero, decimal }: NumberSymbols) =>
  draft.replace(/\d/g, (digit) => String.fromCodePoint(zero + Number(digit))).replace(".", decimal);

/** Turns what was typed or pasted into an ASCII draft, or null when it cannot become a number. */
export function toDraft(text: string, symbols: NumberSymbols, pasted = false): string | null {
  let out = "";
  for (const char of text) {
    const code = char.codePointAt(0)!;
    const zero = [symbols.zero, ARABIC, PERSIAN].find((start) => code >= start && code <= start + 9);
    if (zero !== undefined) out += String(code - zero);
    else if (char === "٫") out += ".";
    else if (char === "−") out += "-";
    else if (!/[\s٬'’\u200e\u200f\u061c\u2066-\u2069]/.test(char)) out += char;
  }
  const marks = out.match(/[.,]/g) ?? [];
  if (marks.length > 1) {
    if (!pasted) return null;
    // Grouped text: the last mark is the decimal one, unless it repeats.
    const last = marks.at(-1)!;
    const cut = marks.filter((mark) => mark === last).length === 1 ? out.lastIndexOf(last) : out.length;
    out = `${out.slice(0, cut).replace(/[.,]/g, "")}${cut < out.length ? `.${out.slice(cut + 1)}` : ""}`;
  } else if (marks[0] === ",") {
    out = out.replace(",", symbols.known && symbols.decimal === "." ? "" : ".");
  }
  return /^[+-]?\d*\.?\d*(?:[eE][+-]?\d*)?$/.test(out) ? out : null;
}

export function parseDraft(draft: string): number | undefined {
  if (!draft.trim()) return undefined;
  const number = Number(draft);
  return Number.isFinite(number) ? number : undefined;
}
