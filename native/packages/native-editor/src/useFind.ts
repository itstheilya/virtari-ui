import { useMemo, useState } from "react";
import { useEvent } from "@virtari-packages/native-utils";
import type { EditorCore } from "./core";
import { findMatches, replaceMatches, type EditorMatch } from "./find";
import type { EditorDecoration } from "@virtari-packages/native-editor-document";

/** Search over the document: where the query is, which match is current, and replacing. */
export function useFind(core: EditorCore) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [replacement, setReplacement] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [at, setAt] = useState(0);
  const matches = useMemo<EditorMatch[]>(() => (open ? findMatches(core.value, query, { caseSensitive }) : []), [open, core.value, query, caseSensitive]);
  const index = matches.length ? Math.min(at, matches.length - 1) : -1;

  /** Decorations by block, then by block or cell. Blocks without a match get nothing, so they are not drawn again. */
  const found = useMemo(() => {
    const byBlock = new Map<string, Map<string, EditorDecoration[]>>();
    matches.forEach((match, i) => {
      const units = byBlock.get(match.block) ?? new Map<string, EditorDecoration[]>();
      units.set(match.key, [...(units.get(match.key) ?? []), { start: match.start, end: match.end, found: i === index ? "active" : "match" }]);
      byBlock.set(match.block, units);
    });
    return byBlock;
  }, [matches, index]);

  const step = useEvent((by: 1 | -1) => { if (matches.length) setAt((index + by + matches.length) % matches.length); });
  const replaceOne = useEvent(() => { const match = matches[index]; if (match) core.commit(replaceMatches(core.latest.current, [match], replacement)); });
  const replaceAll = useEvent(() => { if (matches.length) core.commit(replaceMatches(core.latest.current, matches, replacement)); });
  const search = useEvent((text: string) => { setQuery(text); setAt(0); });

  return { open, setOpen, query, search, replacement, setReplacement, caseSensitive, setCaseSensitive, matches, index, found, step, replaceOne, replaceAll };
}

export type EditorFind = ReturnType<typeof useFind>;
