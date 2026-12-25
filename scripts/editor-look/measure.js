/*
 * Runs inside the page. Finds every block and mark of the document by its text, so no editor needs a hook for it, and reads what
 * the browser computed for it. The same code measures every editor.
 *
 * `spec`: { root: selector of the editor, rtl, probes: [{ block, name, text, marks: [{ name, start, end }], src }] }
 * Returns one record per probe: `{ found, text: {...}, box: {...} | null, marks: { name: {...} } }`.
 */
(spec) => {
  const root = document.querySelector(spec.root);
  if (!root) return { error: `no ${spec.root}` };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const colors = new Map();
  /** Any CSS color as `r,g,b,a`, so `oklch()` on one side and a hex value on the other compare. */
  const rgba = (value) => {
    if (!value || value === "transparent") return "0,0,0,0";
    if (colors.has(value)) return colors.get(value);
    pen.clearRect(0, 0, 1, 1);
    pen.fillStyle = "#000";
    pen.fillStyle = value;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data;
    const out = `${r},${g},${b},${Math.round((a / 255) * 100) / 100}`;
    colors.set(value, out);
    return out;
  };
  const clear = (value) => rgba(value).endsWith(",0");
  const px = (value) => Math.round(Number.parseFloat(value) * 100) / 100 || 0;
  const round = (value) => Math.round(value * 10) / 10;
  const squeeze = (text) => text.replace(/[\s\u200b\u200c\u2060\ufeff]/g, "");
  const face = (family) => (/mono|courier|consolas|menlo/i.test(family) ? "mono" : /(^|,)\s*["']?(georgia|times|serif)/i.test(family) && !/sans/i.test(family.split(",")[0]) ? "serif" : "sans");
  const shown = (element) => {
    for (let at = element; at && at !== root.parentElement; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
    }
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  /* Every piece of text the editor shows, in reading order. */
  const stream = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = squeeze(node.data);
    const parent = node.parentElement;
    if (!text || !parent || parent.closest("textarea, script, style, select, option, [role=tablist], [role=toolbar]") || !shown(parent)) continue;
    stream.push({ node, text, used: false });
  }

  const lineBox = (element) => {
    let at = element;
    while (at !== root && /^(inline|contents)/.test(getComputedStyle(at).display) && getComputedStyle(at).display !== "inline-block" && at.parentElement) at = at.parentElement;
    return at;
  };
  const edges = (style) => ["Top", "Right", "Bottom", "Left"].map((side) => (px(style[`border${side}Width`]) && style[`border${side}Style`] !== "none" && !clear(style[`border${side}Color`]) ? `${px(style[`border${side}Width`])} ${style[`border${side}Style`]} ${rgba(style[`border${side}Color`])}` : "0"));
  /** Top, inline end, bottom, inline start: the same order in both reading directions. */
  const logical = ([top, right, bottom, left]) => (spec.rtl ? [top, left, bottom, right] : [top, right, bottom, left]);
  const corners = (style) => { const [a, b, c, d] = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(px); return (spec.rtl ? [b, a, d, c] : [a, b, c, d]).join(" "); };
  const painted = (style) => !clear(style.backgroundColor) || style.backgroundImage !== "none" || edges(style).some((edge) => edge !== "0");

  const wording = (probe, upTo = probe.text.length) => { let out = ""; for (let at = 0; at < upTo; at++) if (!(probe.loose ?? []).some(([start, end]) => at >= start && at < end)) out += probe.text[at]; return out; };
  let cursor = 0;
  const results = [];
  const claimed = new Map();
  for (const probe of spec.probes) {
    const record = { block: probe.block, name: probe.name, found: false };
    results.push(record);
    if (probe.text === undefined || probe.hidden) continue;
    // A formula is drawn as typeset mathematics by one editor and as its source by another, so its letters are not looked for.
    const want = squeeze(wording(probe));
    if (!want) continue;
    let hit = null;
    for (let from = cursor; from < stream.length && !hit; from++) {
      // A label an editor adds inside the text ("Formula") is stepped over, a few pieces at most.
      let joined = "", skipped = 0;
      const taken = [];
      for (let to = from; to < stream.length && joined.length < want.length && skipped < (probe.loose ? 40 : 3); to++) {
        if (want.startsWith(joined + stream[to].text)) { joined += stream[to].text; taken.push(stream[to]); skipped = 0; } else if (taken.length) skipped++; else break;
        if (joined === want) hit = [from, to, taken];
      }
    }
    if (!hit) continue;
    cursor = hit[1] + 1;
    record.found = true;
    const pieces = hit[2];
    for (const piece of pieces) claimed.set(piece.node, probe);
    record.pieces = pieces;
    record.probe = probe;
  }

  const first = results.find((record) => record.found);
  const side = (rect) => (spec.rtl ? -rect.right : rect.left);
  let origin = 0;
  const out = [];
  let before = null;
  for (const record of results) {
    const { probe, pieces } = record;
    if (!record.found) { out.push({ block: record.block, name: record.name, found: false }); continue; }
    /* The piece of the text at an offset of the document's text. */
    const pieceAt = (offset) => {
      let skip = squeeze(wording(probe, offset)).length;
      for (const piece of pieces) { if (skip < piece.text.length) return piece; skip -= piece.text.length; }
      return pieces[pieces.length - 1];
    };
    const marked = (offset) => (probe.marks ?? []).some((mark) => offset >= mark.start && offset < mark.end);
    let plain = 0;
    while (plain < probe.text.length && (marked(plain) || /\s/.test(probe.text[plain]))) plain++;
    const line = lineBox(pieces[0].node.parentElement);
    // Where every word carries a mark, the block's own style is read from the line.
    const base = plain < probe.text.length && !probe.whole ? pieceAt(plain).node.parentElement : line;
    const style = getComputedStyle(base), lineStyle = getComputedStyle(line);
    const range = document.createRange();
    range.setStartBefore(pieces[0].node);
    range.setEndAfter(pieces[pieces.length - 1].node);
    const glyphs = range.getBoundingClientRect(), whole = line.getBoundingClientRect();
    // The room the text itself takes: the line without its own padding and edges.
    const lineRect = { top: whole.top + px(lineStyle.paddingTop) + px(lineStyle.borderTopWidth), bottom: whole.bottom - px(lineStyle.paddingBottom) - px(lineStyle.borderBottomWidth) };
    // A band the editor draws inside the same element (the language above code) is not text: there the text is where its letters are.
    const made = (part) => { const own = getComputedStyle(line, part); return own.content !== "none" && own.content !== "normal" && own.position !== "absolute" && !/^inline/.test(own.display); };
    if ((made("::before") || made("::after")) && lineStyle.lineHeight !== "normal") {
      const rects = [...range.getClientRects()].filter((rect) => rect.height > 0), lead = px(lineStyle.lineHeight);
      if (rects.length && made("::before")) lineRect.top = rects[0].top - (lead - rects[0].height) / 2;
      if (rects.length && made("::after")) lineRect.bottom = Math.max(...rects.map((rect) => rect.bottom + (lead - rect.height) / 2));
    }
    lineRect.height = lineRect.bottom - lineRect.top;
    const fontSize = px(style.fontSize);
    const text = {
      face: face(style.fontFamily),
      size: fontSize,
      weight: Number(style.fontWeight) || style.fontWeight,
      slant: style.fontStyle,
      lineHeight: lineStyle.lineHeight === "normal" ? "normal" : px(lineStyle.lineHeight),
      color: rgba(style.color),
      tracking: style.letterSpacing === "normal" ? 0 : Math.round((px(style.letterSpacing) / fontSize) * 1000) / 1000,
      align: { left: spec.rtl ? "end" : "start", right: spec.rtl ? "start" : "end", "-webkit-auto": "start" }[lineStyle.textAlign] ?? lineStyle.textAlign,
      height: probe.spans ? null : round(lineRect.height),
    };
    /* The nearest thing around the text that is painted and holds no other block: a callout, a cell, a card. */
    let box = null;
    for (let at = line; at && at !== root; at = at.parentElement) {
      let foreign = false;
      const inner = document.createTreeWalker(at, NodeFilter.SHOW_TEXT);
      for (let node = inner.nextNode(); node && !foreign; node = inner.nextNode()) { const owner = claimed.get(node); if (owner && owner !== probe) foreign = true; }
      if (foreign && !probe.rows) break;
      const own = getComputedStyle(at);
      if (!painted(own)) continue;
      const rect = at.getBoundingClientRect();
      let lines = logical(edges(own)).join(" | ");
      if (probe.group || probe.rows) {
        // A cell: one editor draws a line on every side and lets them fall together, another draws each line once. What a line looks like is what counts.
        let one = edges(own).find((edge) => edge !== "0");
        for (let up = at.parentElement; !one && up && up !== root; up = up.parentElement) one = edges(getComputedStyle(up)).find((edge) => edge !== "0");
        lines = one ?? "0";
      }
      box = {
        fill: own.backgroundImage !== "none" ? "image" : rgba(own.backgroundColor),
        edges: lines,
        radius: corners(own),
        insetTop: round(lineRect.top - rect.top), insetBottom: probe.spans ? null : round(rect.bottom - lineRect.bottom),
        insetStart: /center|end/.test(text.align) ? null : round(spec.rtl ? rect.right - glyphs.right : glyphs.left - rect.left),
        // A cell's lines fall together with its neighbours' in one editor and not in another, so its room is read as written.
        ...(probe.group ? { insetTop: px(own.paddingTop), insetBottom: probe.spans ? null : px(own.paddingBottom), insetStart: px(spec.rtl ? own.paddingRight : own.paddingLeft) } : null),
        // A row of a frame: the line of the frame is what can be compared, the box is drawn in two ways.
        ...(probe.rows ? { fill: "none", radius: null, insetTop: null, insetBottom: null, insetStart: null } : null),
        rect,
      };
      break;
    }
    const outer = box && !probe.group && !probe.rows ? box.rect : lineRect;
    if (record === first) origin = side(glyphs);
    const entry = { block: record.block, name: record.name, found: true, text, box: box && { ...box, rect: undefined }, marks: {} };
    entry.start = /center|end/.test(text.align) || probe.group ? null : round(side(glyphs) - origin);
    entry.gap = before && before.block !== record.block ? round(outer.top - before.rect.bottom) : null;
    if (!before || before.block !== record.block || outer.bottom > before.rect.bottom) before = { block: record.block, rect: outer };
    for (const mark of probe.marks ?? []) {
      if ((probe.loose ?? []).some(([start, end]) => mark.start >= start && mark.start < end)) continue;
      const piece = pieceAt(mark.start);
      const element = piece.node.parentElement, own = getComputedStyle(element);
      // A line under or through the text is not inherited by the computed style, and a fill may sit on a wrapper.
      const lines = new Set();
      let fill = "0,0,0,0", holder = null, lift = "baseline";
      for (let at = element; at && at !== line; at = at.parentElement) {
        const each = getComputedStyle(at);
        for (const part of each.textDecorationLine.split(" ")) if (part !== "none") lines.add(part);
        if (!holder && (!clear(each.backgroundColor) || edges(each).some((edge) => edge !== "0"))) { holder = each; fill = rgba(each.backgroundColor); }
        if (lift === "baseline" && each.verticalAlign !== "baseline") lift = each.verticalAlign;
        if (lift === "baseline" && each.position === "relative" && px(each.top)) lift = px(each.top) < 0 ? "super" : "sub";
      }
      const markRange = document.createRange();
      markRange.selectNodeContents(piece.node);
      entry.marks[mark.name] = {
        face: face(own.fontFamily), size: px(own.fontSize), weight: Number(own.fontWeight) || own.fontWeight, slant: own.fontStyle, color: rgba(own.color),
        lines: [...lines].sort().join(" ") || "none", fill, transform: own.textTransform, lift,
        pad: holder ? `${px(holder.paddingTop)} ${px(spec.rtl ? holder.paddingLeft : holder.paddingRight)} ${px(holder.paddingBottom)} ${px(spec.rtl ? holder.paddingRight : holder.paddingLeft)}` : "0 0 0 0",
        radius: holder ? corners(holder) : "0 0 0 0",
        edges: holder ? logical(edges(holder)).join(" | ") : "0 | 0 | 0 | 0",
        shown: squeeze(piece.node.data) === squeeze(probe.text.slice(mark.start, mark.end)) || squeeze(piece.node.data).length >= 1,
      };
    }
    out.push(entry);
  }
  return { probes: out, width: round(root.getBoundingClientRect().width) };
}
