import type { ToastData, ToastOptions } from "./types";

type Listener = () => void;
const DEFAULT_DURATION = 4000;
const ERROR_DURATION = 8000;
const ACTION_DURATION = 10000;

let counter = 0;
let snapshot: readonly ToastData[] = [];
let defaultDuration = DEFAULT_DURATION;
let maxToasts = Infinity;
let toasters = 0;
const listeners = new Set<Listener>();

export const createToastId = () => `vds-toast-${++counter}-${Date.now().toString(36)}`;

/** An error takes longer to read and an action longer to reach. */
function timeFor({ type, action, actions }: Pick<ToastOptions, "type" | "action" | "actions">, wanted?: number) {
  if (wanted !== undefined) return Math.max(0, wanted);
  if (type === "loading") return 0;
  if (action || actions?.primary || actions?.secondary) return Math.max(defaultDuration, ACTION_DURATION);
  return type === "error" ? Math.max(defaultDuration, ERROR_DURATION) : defaultDuration;
}

function commit(next: readonly ToastData[]) {
  const over = next.length - maxToasts;
  snapshot = over > 0 ? next.slice(over) : next;
  listeners.forEach((listener) => listener());
}
const patch = (id: string, change: Partial<ToastData>) => commit(snapshot.map((toast) => (toast.id === id ? { ...toast, ...change } : toast)));

export const toastStore = {
  getSnapshot: () => snapshot,
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  /** A `Toaster` plays exits. Without one, closing removes at once. */
  attach() {
    toasters++;
    return () => { toasters--; };
  },
  setDefaultDuration(ms: number) { defaultDuration = ms; },
  setMaxToasts(max: number | undefined) {
    maxToasts = max ?? Infinity;
    if (snapshot.length > maxToasts) commit(snapshot);
  },
  add({ id = createToastId(), type = "default", duration, dismissible = true, ...rest }: ToastOptions): string {
    const toast: ToastData = { ...rest, id, type, dismissible, duration: timeFor({ type, ...rest }, duration), createdAt: Date.now(), closing: false };
    commit(snapshot.some((entry) => entry.id === id) ? snapshot.map((entry) => (entry.id === id ? toast : entry)) : [...snapshot, toast]);
    return id;
  },
  /** Changes a toast in place and starts its time again. */
  update(id: string, { duration, ...change }: Partial<Omit<ToastOptions, "id">>) {
    const current = snapshot.find((toast) => toast.id === id);
    if (!current || current.closing) return;
    const next = { ...current, ...change };
    const retimed = duration !== undefined || (current.type === "loading" && next.type !== "loading");
    patch(id, { ...change, duration: retimed ? timeFor(next, duration) : current.duration, createdAt: Date.now() });
  },
  close(id: string) {
    if (!toasters) toastStore.remove(id);
    else if (snapshot.some((toast) => toast.id === id && !toast.closing)) patch(id, { closing: true });
  },
  closeAll() {
    if (!toasters) toastStore.removeAll();
    else if (snapshot.length) commit(snapshot.map((toast) => ({ ...toast, closing: true })));
  },
  remove(id: string) {
    if (snapshot.some((toast) => toast.id === id)) commit(snapshot.filter((toast) => toast.id !== id));
  },
  removeAll() { if (snapshot.length) commit([]); },
};
