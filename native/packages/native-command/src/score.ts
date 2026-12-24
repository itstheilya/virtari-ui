import { foldText } from "@virtari-packages/native-select";

const breaks = /[\s\-_/.,:()]/;
const starts = (text: string, at: number) => at === 0 || breaks.test(text[at - 1]!);

function one(text: string, word: string): number {
  if (text === word) return 1;
  let at = text.indexOf(word), best = 0;
  if (at === 0) return 0.95;
  for (; at > 0; at = text.indexOf(word, at + 1)) best = Math.max(best, starts(text, at) ? 0.9 : 0.75);
  if (best) return best;
  // Letters in order, with gaps. Beginnings of words and runs count for more, so "np" finds "New project" first.
  let from = 0, points = 0, last = -2;
  for (const letter of word) {
    let next = text.indexOf(letter, from);
    for (let probe = next; probe >= 0; probe = text.indexOf(letter, probe + 1)) if (starts(text, probe)) { next = probe; break; }
    if (next < 0) next = text.indexOf(letter, from);
    if (next < 0) return 0;
    points += starts(text, next) ? 1 : next === last + 1 ? 0.8 : 0.3;
    last = next;
    from = next + 1;
  }
  const quality = points / word.length;
  return quality < 0.5 ? 0 : 0.7 * quality;
}

/** How well a command matches, from 0 (not at all) to 1. Every word of the query has to be found, in any order. */
export function commandScore(text: string, search: string, keywords: readonly string[] = []): number {
  const words = foldText(search).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const main = foldText(text), extra = keywords.map(foldText);
  const whole = one(main, words.join(" "));
  if (whole >= 0.75) return whole;
  let sum = 0;
  for (const word of words) {
    const best = Math.max(one(main, word), ...extra.map((keyword) => one(keyword, word) * 0.9));
    if (!best) return 0;
    sum += best;
  }
  return Math.max(whole, (sum / words.length) * 0.9);
}
