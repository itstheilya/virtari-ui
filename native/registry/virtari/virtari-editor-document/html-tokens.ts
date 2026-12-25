/* A small HTML tokenizer. It never builds a DOM and never runs anything: tags become tokens, and what could carry code is dropped whole. */

export type HtmlToken =
  | { type: "open"; tag: string; attrs: Record<string, string>; selfClosing: boolean }
  | { type: "close"; tag: string }
  | { type: "text"; text: string };

/** Elements whose content is not text of the document. */
const DROPPED = new Set(["script", "style", "object", "embed", "noscript", "template", "head", "title", "svg", "math", "canvas", "audio", "select", "textarea", "button", "frameset", "applet", "link", "meta", "base"]);
/** Media that is read as one tag: its address is kept for the reader to check, and what it holds is left out. */
const ATOMS = new Set(["iframe", "video"]);
const VOID = new Set(["br", "hr", "img", "input", "col", "wbr", "area", "source", "track", "param"]);
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: "\u00a0", copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", bull: "•", middot: "·", laquo: "«", raquo: "»", euro: "€", pound: "£", deg: "°", times: "×" };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);?/gi, (whole, name: string) => {
    if (name[0] === "#") {
      const code = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      // Control characters and code points that do not exist are not text.
      return code > 31 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "";
    }
    return NAMED[name.toLowerCase()] ?? whole;
  });
}

export const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function readAttrs(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const match of source.matchAll(ATTR)) {
    const name = match[1]!.toLowerCase();
    // Handlers are code. The first value of a name wins, as in a browser.
    if (name.startsWith("on") || name in attrs) continue;
    attrs[name] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attrs;
}

/** Cuts HTML into tags and text. Comments, doctypes, and scripts, styles and frames with all they hold are left out. */
export function tokenizeHtml(html: string): HtmlToken[] {
  const tokens: HtmlToken[] = [];
  const length = html.length;
  let at = 0;
  const text = (to: number) => { if (to > at) tokens.push({ type: "text", text: decodeEntities(html.slice(at, to)) }); };
  while (at < length) {
    const open = html.indexOf("<", at);
    if (open < 0) { text(length); break; }
    text(open);
    at = open;
    if (html.startsWith("<!--", at)) { const end = html.indexOf("-->", at + 4); at = end < 0 ? length : end + 3; continue; }
    if (html[at + 1] === "!" || html[at + 1] === "?") { const end = html.indexOf(">", at); at = end < 0 ? length : end + 1; continue; }
    const tag = /^<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)/.exec(html.slice(at, at + 64));
    if (!tag) { tokens.push({ type: "text", text: "<" }); at += 1; continue; }
    // The end of the tag is the first `>` outside a quoted value.
    let end = at + tag[0].length, quote = "";
    for (; end < length; end++) {
      const char = html[end]!;
      if (quote) { if (char === quote) quote = ""; }
      else if (char === "\"" || char === "'") quote = char;
      else if (char === ">") break;
    }
    const inside = html.slice(at + tag[0].length, end);
    const name = tag[2]!.toLowerCase();
    at = Math.min(length, end + 1);
    if (tag[1]) { tokens.push({ type: "close", tag: name }); continue; }
    if (DROPPED.has(name)) {
      if (VOID.has(name) || /\/\s*$/.test(inside)) continue;
      const close = new RegExp(`</${name}\\s*>`, "i").exec(html.slice(at));
      at = close ? at + close.index + close[0].length : length;
      continue;
    }
    const attrs = readAttrs(inside);
    if (ATOMS.has(name)) {
      let held = "";
      if (!/\/\s*$/.test(inside)) {
        const close = new RegExp(`</${name}\\s*>`, "i").exec(html.slice(at));
        held = close ? html.slice(at, at + close.index) : "";
        at = close ? at + close.index + close[0].length : length;
      }
      // A video may name its file in a `source` inside it.
      const source = name === "video" && !attrs.src ? /<source\b[^>]*>/i.exec(held) : null;
      if (source) { const src = readAttrs(source[0].slice(7)).src; if (src) attrs.src = src; }
      tokens.push({ type: "open", tag: name, attrs, selfClosing: true });
      continue;
    }
    tokens.push({ type: "open", tag: name, attrs, selfClosing: VOID.has(name) || /\/\s*$/.test(inside) });
  }
  return tokens;
}

/** `color: red; text-align: center` as a map. */
export function readStyle(style: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (style ?? "").split(";")) {
    const cut = part.indexOf(":");
    if (cut > 0) out[part.slice(0, cut).trim().toLowerCase()] = part.slice(cut + 1).trim();
  }
  return out;
}
