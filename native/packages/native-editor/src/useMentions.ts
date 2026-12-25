import { useEffect, useRef, useState, type ReactNode } from "react";
import type { IconComponent } from "@virtari-packages/native-icons";
import { mentionQuery, type MentionQuery } from "./typing";
import type { EditorSelection, EditorText } from "@virtari-packages/native-editor-document";

export interface EditorMentionItem {
  id: string;
  /** The name written into the text after the trigger. */
  label: string;
  description?: string;
  icon?: IconComponent;
  /** Drawn in place of the icon, for example an Avatar. */
  leading?: ReactNode;
}

export interface EditorMentionSource {
  /** One character: `@` for people, `#` for tags. */
  trigger: string;
  /** Called with what was typed after the trigger, as it changes. May answer later; an older answer never replaces a newer one. */
  onSearch: (query: string) => EditorMentionItem[] | Promise<EditorMentionItem[]>;
}

export interface MentionState { query: MentionQuery; items: EditorMentionItem[]; loading: boolean }

/** Watches the word under the caret and asks the app for names when it starts with a trigger. */
export function useMentions(sources: readonly EditorMentionSource[] | undefined, text: EditorText | null, selection: EditorSelection): MentionState | null {
  const triggers = sources?.map((source) => source.trigger) ?? [];
  const query = text && triggers.length && selection.start === selection.end ? mentionQuery(text, selection.end, triggers) : null;
  const [found, setFound] = useState<{ token: string; items: EditorMentionItem[] } | null>(null);
  const token = query ? `${query.trigger}${query.query}` : null;
  const latest = useRef(sources);
  latest.current = sources;
  useEffect(() => {
    if (token === null) { setFound(null); return; }
    let current = true;
    const source = latest.current?.find((item) => item.trigger === token[0]);
    void Promise.resolve(source?.onSearch(token.slice(1)) ?? []).then((items) => { if (current) setFound({ token, items }); }, () => { if (current) setFound({ token, items: [] }); });
    return () => { current = false; };
  }, [token]);
  if (!query) return null;
  // While the answer for this query is on its way, the last list stays, so it does not flicker with every letter.
  return { query, items: found?.items ?? [], loading: found?.token !== token };
}
