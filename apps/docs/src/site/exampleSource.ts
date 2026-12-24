/* Each example's code is read from the page that renders it, so it cannot drift. */
const SOURCES = import.meta.glob<string>("../pages/*Page.tsx", { query: "?raw", import: "default" });
const byId = new Map(Object.entries(SOURCES).map(([path, load]) => [path.replace(/^.*\/|Page\.tsx$/g, "").toLowerCase(), load]));

export function loadPageSource(page: string) {
  return byId.get(page.replace(/-/g, "").toLowerCase())?.() ?? Promise.resolve(null);
}

function dedent(code: string) {
  const lines = code.replace(/^\s*\n|\s+$/g, "").split("\n");
  const depth = Math.min(...lines.filter(line => line.trim()).map(line => line.match(/^ */)![0].length));
  return lines.map(line => line.slice(depth)).join("\n");
}

/** Returns the JSX between <Section title="…"> and its closing tag. */
export function findExample(source: string, title: string) {
  const at = source.indexOf(`title="${title}"`);
  if (at < 0) return null;
  const start = source.lastIndexOf("<Section", at);
  const end = source.indexOf("</Section>", at);
  if (start < 0 || end < 0) return null;
  /* Find the end of the opening tag, skipping > inside strings and braces. */
  let quote = "";
  let depth = 0;
  let index = start;
  for (; index < end; index++) {
    const char = source[index];
    if (quote) { if (char === quote) quote = ""; continue; }
    if (char === '"' || char === "`") quote = char;
    else if (char === "{") depth++;
    else if (char === "}") depth--;
    else if (char === ">" && !depth) break;
  }
  const body = dedent(source.slice(index + 1, end));
  return body || null;
}

