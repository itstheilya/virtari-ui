/*
 * A small pass over HTML that comes from outside (a server, a paste, another app)
 * before the engine reads it. On iOS and Android the engine has no sanitizer of
 * its own, and a link's address reaches `Linking.openURL` as written.
 *
 * Every tag is read and written again from its parts, so nothing malformed
 * passes through: what cannot be read as a tag becomes text.
 */

/** Elements that are removed together with everything inside them. */
const DROPPED = new Set(["script", "style", "iframe", "frame", "frameset", "object", "embed", "applet", "noscript", "template", "svg", "math", "head", "title", "audio", "video", "canvas", "select", "textarea", "xmp", "plaintext", "noembed", "noframes"]);
/** Elements whose tag is removed and whose text stays. */
const UNWRAPPED = new Set(["form", "input", "button", "link", "meta", "base", "body", "label", "dialog", "portal", "marquee", "slot"]);
const URL_ATTRIBUTES = new Set(["href", "src", "xlink:href", "action", "formaction", "poster", "background", "cite", "data", "srcset", "ping", "longdesc", "lowsrc", "dynsrc"]);
const REMOVED_ATTRIBUTES = new Set(["srcdoc", "formaction", "action", "ping", "background", "dynsrc", "lowsrc", "srcset", "data", "is", "nonce", "integrity", "http-equiv"]);
const LINK_PROTOCOLS = new Set(["http", "https", "mailto", "tel", "sms"]);
const IMAGE_PROTOCOLS = new Set(["http", "https", "file", "content", "blob", "ph", "assets-library", "asset"]);
const NAME = /^[a-zA-Z][a-zA-Z0-9-]*$/;
const ATTRIBUTE = /^[a-zA-Z_][a-zA-Z0-9_.:-]*$/;
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", colon: ":", tab: "\t", newline: "\n", nbsp: "\u00a0", sol: "/", lpar: "(", rpar: ")" };

function decode(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);?/gi, (whole, body: string) => {
    if (body[0] !== "#") return ENTITIES[body.toLowerCase()] ?? whole;
    const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
  });
}

const escapeAttribute = (value: string) => value.replace(/&(?!(#x[0-9a-f]+|#[0-9]+|[a-z]+);)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The scheme of an address the way a browser reads it, "" for a relative one. */
function protocolOf(address: string): string {
  // Browsers drop control characters and spaces inside a scheme, so "java\tscript:" still runs.
  const plain = decode(address).replace(/[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, "");
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(plain);
  return match ? match[1]!.toLowerCase() : "";
}

/** True for web, mail, phone and message addresses, and for addresses inside the app. */
export function isSafeHref(href: string): boolean {
  const protocol = protocolOf(href);
  return protocol === "" || LINK_PROTOCOLS.has(protocol);
}

/** True for an image address the document may load: web, local file, or an inline bitmap. */
export function isSafeImageSource(src: string): boolean {
  const protocol = protocolOf(src);
  if (protocol === "") return true;
  if (protocol === "data") return /^data:image\/(png|jpe?g|gif|webp|avif|heic|heif|bmp)[;,]/i.test(decode(src).replace(/\s/g, ""));
  return IMAGE_PROTOCOLS.has(protocol);
}

/** Keeps declarations that only set a value. Anything that can load or run something goes. */
function cleanStyle(style: string): string {
  const parts = decode(style).split(";").map((part) => part.trim()).filter(Boolean);
  const kept = parts.filter((part) => {
    if (!/^[a-zA-Z-]+\s*:/.test(part)) return false;
    const plain = part.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\\[0-9a-f]{1,6}\s?|\\/gi, "").replace(/\s/g, "").toLowerCase();
    return !/url\(|expression\(|javascript:|vbscript:|@import|behavior:|-moz-binding|image-set\(|<|>/.test(plain) && !/^(position|behavior)\s*:/i.test(part);
  });
  // An untouched style keeps its exact spelling, so a clean document comes out as it went in.
  return kept.length === parts.length && !/&/.test(style) ? style : kept.join("; ");
}

export interface Tag { name: string; closing: boolean; selfClosing: boolean; attributes: Array<[string, string | null]>; end: number }

/** Reads one tag starting at `<`. Null when what follows is not a tag. */
export function readTag(html: string, at: number): Tag | null {
  let i = at + 1;
  const closing = html[i] === "/";
  if (closing) i++;
  let j = i;
  while (j < html.length && /[a-zA-Z0-9-]/.test(html[j]!)) j++;
  const name = html.slice(i, j);
  if (!NAME.test(name)) return null;
  const attributes: Tag["attributes"] = [];
  i = j;
  for (;;) {
    while (i < html.length && /[\s/]/.test(html[i]!)) i++;
    if (i >= html.length) return null;
    if (html[i] === ">") return { name: name.toLowerCase(), closing, selfClosing: html[i - 1] === "/", attributes, end: i + 1 };
    j = i;
    while (j < html.length && !/[\s=>/]/.test(html[j]!)) j++;
    // A stray "=" or quote: step over it, so the loop always moves.
    if (j === i) { i++; continue; }
    const key = html.slice(i, j);
    i = j;
    while (i < html.length && /\s/.test(html[i]!)) i++;
    let value: string | null = null;
    if (html[i] === "=") {
      i++;
      while (i < html.length && /\s/.test(html[i]!)) i++;
      const quote = html[i];
      if (quote === "\"" || quote === "'") {
        const close = html.indexOf(quote, i + 1);
        if (close < 0) return null;
        value = html.slice(i + 1, close);
        i = close + 1;
      } else {
        j = i;
        while (j < html.length && !/[\s>]/.test(html[j]!)) j++;
        value = html.slice(i, j);
        i = j;
      }
    }
    attributes.push([key, value]);
  }
}

function writeTag(tag: Tag): string {
  if (tag.closing) return `</${tag.name}>`;
  let out = `<${tag.name}`;
  const seen = new Set<string>();
  for (const [key, value] of tag.attributes) {
    const name = key.toLowerCase();
    if (!ATTRIBUTE.test(key) || seen.has(name) || name.startsWith("on") || REMOVED_ATTRIBUTES.has(name)) continue;
    seen.add(name);
    if (value === null) { out += ` ${name}`; continue; }
    if (name === "style") {
      const style = cleanStyle(value);
      if (style) out += ` style="${escapeAttribute(style)}"`;
      continue;
    }
    if (URL_ATTRIBUTES.has(name) && !(tag.name === "img" && name === "src" ? isSafeImageSource(value) : isSafeHref(value))) continue;
    // A mention's own attributes are plain data, but an address hidden in one could be opened by the app later.
    if (!URL_ATTRIBUTES.has(name) && /^\s*(javascript|vbscript|data)\s*:/i.test(decode(value).replace(/[\u0000-\u0020]/g, ""))) continue;
    out += ` ${name}="${escapeAttribute(value)}"`;
  }
  return tag.selfClosing ? `${out}/>` : `${out}>`;
}

/**
 * Removes what could run or load something from HTML: scripts and other active
 * elements with their content, comments, event attributes, addresses that are
 * not web, mail, phone or message links, and style declarations that load a
 * resource. Formatting is left alone.
 */
export function sanitizeHtml(html: string): string {
  let out = "";
  let i = 0;
  while (i < html.length) {
    const open = html.indexOf("<", i);
    if (open < 0) { out += html.slice(i); break; }
    out += html.slice(i, open);
    if (html.startsWith("<!--", open)) {
      const close = html.indexOf("-->", open + 4);
      i = close < 0 ? html.length : close + 3;
      continue;
    }
    if (html[open + 1] === "!" || html[open + 1] === "?") {
      const close = html.indexOf(">", open);
      i = close < 0 ? html.length : close + 1;
      continue;
    }
    const tag = readTag(html, open);
    if (!tag) { out += "&lt;"; i = open + 1; continue; }
    i = tag.end;
    if (DROPPED.has(tag.name)) {
      if (tag.closing) continue;
      // Everything up to the matching end tag goes. Without one, the rest of the text goes.
      const close = new RegExp(`</${tag.name}\\s*>`, "i").exec(html.slice(i));
      i = close ? i + close.index + close[0].length : html.length;
      continue;
    }
    if (UNWRAPPED.has(tag.name)) continue;
    out += writeTag(tag);
  }
  return out;
}

/** The words of an HTML document, one line per block, for counting and previews. */
export function htmlToText(html: string): string {
  return decode(
    sanitizeHtml(html)
      .replace(/<img\b[^>]*>/gi, "")
      .replace(/<br\s*\/?>|<\/(p|h[1-6]|li|blockquote|codeblock|div)>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  ).replace(/\n{2,}/g, "\n").trim();
}
