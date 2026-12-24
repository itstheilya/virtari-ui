/** Text for comparing: lower case, no accents, and one form of the Arabic letters that Persian and Arabic keyboards type differently. */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, "").toLowerCase()
    .replace(/[\u0649\u064a]/g, "\u06cc").replace(/\u0643/g, "\u06a9").replace(/\u200c/g, " ").replace(/ß/g, "ss").replace(/ø/g, "o").replace(/ł/g, "l").trim();
}
