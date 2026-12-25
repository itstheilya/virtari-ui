/*
 * The shared document with its wording in Persian, for the right-to-left pictures and measures.
 * Only the words change: every block, mark and attribute stays, with the marks moved to where their words now are.
 * Code, formulas, addresses and file names stay as they are, as they would in a Persian document.
 */

const WORDS = {
  Title: "عنوان", bold: "پررنگ", italic: "کج", under: "زیرخط", strike: "خط‌خورده", code: "کد", sub: "زیر", sup: "بالا", link: "پیوند", red: "قرمز", hi: "سلام",
  "@Ada": "@آدا", no: "یاد", te: "داشت", bi: "بز", g: "رگ", serif: "سریف", UP: "بالا", hex: "رنگ", Four: "چهار", Six: "شش", a: "الف", b: "ب", deep: "ژرف", c: "پ",
  one: "یک", inside: "درون", two: "دو", done: "انجام شد", todo: "کار", line: "خط", "line two": "خط دو", Careful: "مراقب باشید", Note: "یادداشت", "Open me": "بازم کن",
  "inside one": "درون یک", Closed: "بسته", p1: "بند", li: "مورد", nested: "تودرتو", "Alt text": "متن جایگزین", "A caption": "یک شرح", One: "یک", First: "نخست",
  body: "متن", Two: "دو", Second: "دوم", "Step A": "گام الف", "Do A": "الف را انجام بده", "Step B": "گام ب", "Do B": "ب را انجام بده", Words: "واژه‌ها",
  H1: "ستون ۱", H2: "ستون ۲", H3: "ستون ۳", wide: "پهن", x: "ت", tall: "بلند", m: "م", n: "ن", o: "و", p: "ه", end: "پایان",
};

/** One piece of wording, its spaces and line breaks kept. */
const say = (piece) => piece.split("\n").map((line) => { const word = line.trim(); return WORDS[word] === undefined ? line : line.replace(word, WORDS[word]); }).join("\n");

/** A text and its marks, reworded between the places where a mark starts or ends. */
function reword(unit) {
  if (!unit?.text) return unit;
  const marks = unit.marks ?? [];
  const fixed = marks.filter((mark) => mark.type === "math");
  const cuts = [...new Set([0, unit.text.length, ...marks.flatMap((mark) => [mark.start, mark.end])])].sort((one, other) => one - other);
  const moved = new Map([[0, 0]]);
  let text = "";
  for (let at = 0; at < cuts.length - 1; at++) {
    const piece = unit.text.slice(cuts[at], cuts[at + 1]);
    text += fixed.some((mark) => cuts[at] >= mark.start && cuts[at] < mark.end) ? piece : say(piece);
    moved.set(cuts[at + 1], text.length);
  }
  return { ...unit, text, ...(unit.marks ? { marks: marks.map((mark) => ({ ...mark, start: moved.get(mark.start), end: moved.get(mark.end) })) } : null) };
}

export function persian(value) {
  return {
    ...value,
    blocks: value.blocks.map((block) => {
      if (block.type === "code" || block.type === "math" || block.type === "file") return block;
      const next = { ...reword(block) };
      if (block.caption) next.caption = say(block.caption);
      if (block.items) next.items = block.items.map((item) => ({ ...item, ...(item.title ? { title: reword(item.title) } : null), ...(item.body ? { body: reword(item.body) } : null) }));
      if (block.table) next.table = { ...block.table, rows: block.table.rows.map((cells) => cells.map(reword)) };
      return next;
    }),
  };
}
