/* Undo and redo: a list of earlier states. Typing in one place within a second is one step. */

export interface EditorHistory<T> { past: T[]; future: T[]; key: string; time: number }

export const HISTORY_LIMIT = 100;
export const HISTORY_COALESCE = 1000;

export const createHistory = <T,>(): EditorHistory<T> => ({ past: [], future: [], key: "", time: 0 });

/**
 * Notes the state that is about to be replaced. Changes with the same `key`
 * inside a second share one step, so a word is not undone letter by letter.
 */
export function recordHistory<T>(history: EditorHistory<T>, current: T, key = "", now = Date.now()): void {
  if (!key || key !== history.key || now - history.time > HISTORY_COALESCE) {
    history.past.push(current);
    if (history.past.length > HISTORY_LIMIT) history.past.shift();
  }
  history.future = [];
  history.key = key;
  history.time = now;
}

/** Steps back or forward. Returns the state to show, or undefined when there is none. */
export function travelHistory<T>(history: EditorHistory<T>, current: T, direction: "undo" | "redo"): T | undefined {
  const source = direction === "undo" ? history.past : history.future, sink = direction === "undo" ? history.future : history.past;
  const next = source.pop();
  if (next === undefined) return undefined;
  sink.push(current);
  history.key = "";
  return next;
}
