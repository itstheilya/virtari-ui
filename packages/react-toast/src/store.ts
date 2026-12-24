import type { ToastData, ToastOptions } from "./types";

type Listener = (snapshot: readonly ToastData[]) => void;

const DEFAULT_DURATION = 4000;

let counter = 0;
let snapshot: readonly ToastData[] = Object.freeze<ToastData[]>([]);
const listeners = new Set<Listener>();

let defaultDuration = DEFAULT_DURATION;
let maxToasts = Infinity;

/* Mounted toasts leave with an animation: each registers how to start it. */
const closers = new Map<string, () => void>();
const closing = new Set<string>();

export function createToastId(): string {
  return `vds-toast-${++counter}-${Date.now().toString(36)}`;
}

/** Time to reach an action by keyboard or switch, and to read what went wrong. */
const ACTION_DURATION = 10000;
const ERROR_DURATION = 8000;

function resolveDuration(type: ToastData["type"], requested?: number, hasActions = false): number {
  if (requested !== undefined) return Math.max(0, requested);
  if (type === "loading") return 0;
  if (hasActions && defaultDuration > 0) return Math.max(defaultDuration, ACTION_DURATION);
  if (type === "error" && defaultDuration > 0) return Math.max(defaultDuration, ERROR_DURATION);
  return defaultDuration;
}

function commit(next: readonly ToastData[]) {
  snapshot = Object.freeze(next);
  for (const l of listeners) l(snapshot);
}

function enforceCap(list: readonly ToastData[]): readonly ToastData[] {
  if (list.length <= maxToasts) return list;
  return list.slice(list.length - maxToasts);
}

export const toastStore = {
  getSnapshot(): readonly ToastData[] {
    return snapshot;
  },

  subscribe(l: Listener): () => void {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },

  setDefaultDuration(ms: number): void {
    defaultDuration = ms;
  },

  setMaxToasts(n: number | undefined): void {
    maxToasts = n ?? Infinity;
    const trimmed = enforceCap(snapshot);
    if (trimmed !== snapshot) commit(trimmed);
  },

  add(opts: ToastOptions): string {
    const id = opts.id ?? createToastId();
    closing.delete(id);
    const type = opts.type ?? "default";
    const toast: ToastData = {
      id,
      type,
      title: opts.title,
      description: opts.description,
      action: opts.action,
      actions: opts.actions,
      duration: resolveDuration(
        type,
        opts.duration,
        Boolean(opts.action || opts.actions?.primary || opts.actions?.secondary),
      ),
      dismissible: opts.dismissible ?? true,
      icon: opts.icon,
      createdAt: Date.now(),
    };

    const existingIdx = snapshot.findIndex((t) => t.id === id);
    const next =
      existingIdx !== -1
        ? [
            ...snapshot.slice(0, existingIdx),
            toast,
            ...snapshot.slice(existingIdx + 1),
          ]
        : [...snapshot, toast];

    commit(enforceCap(next));
    return id;
  },

  update(id: string, patch: Partial<Omit<ToastOptions, "id">>): void {
    const idx = snapshot.findIndex((t) => t.id === id);
    if (idx === -1) return;

    const current = snapshot[idx];
    const nextType = patch.type ?? current.type;
    const typeChanged = patch.type !== undefined && patch.type !== current.type;
    const leavingLoading = current.type === "loading" && typeChanged;

    const duration =
      patch.duration !== undefined
        ? Math.max(0, patch.duration)
        : leavingLoading
        ? resolveDuration(nextType)
        : current.duration;

    const updated: ToastData = {
      ...current,
      ...patch,
      type: nextType,
      duration,
      dismissible: patch.dismissible ?? current.dismissible,
      createdAt: Date.now(),
    };

    const next = [
      ...snapshot.slice(0, idx),
      updated,
      ...snapshot.slice(idx + 1),
    ];
    commit(next);
  },

  registerCloser(id: string, close: () => void): () => void {
    closers.set(id, close);
    return () => {
      if (closers.get(id) === close) closers.delete(id);
    };
  },

  markClosing(id: string): void {
    closing.add(id);
  },

  isClosing(id: string): boolean {
    return closing.has(id);
  },

  /** Plays the exit when the toast is on screen, otherwise removes it at once. */
  close(id: string): void {
    const close = closers.get(id);
    if (close) close();
    else toastStore.remove(id);
  },

  closeAll(): void {
    for (const { id } of snapshot) toastStore.close(id);
  },

  remove(id: string): void {
    closing.delete(id);
    const next = snapshot.filter((t) => t.id !== id);
    if (next.length !== snapshot.length) commit(next);
  },

  removeAll(): void {
    closing.clear();
    if (snapshot.length === 0) return;
    commit([]);
  },
};
