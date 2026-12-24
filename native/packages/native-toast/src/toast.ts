import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { createToastId, toastStore } from "./store";
import type { ToastActionConfig, ToastActions, ToastData, ToastOptions } from "./types";

type Extra = Omit<ToastOptions, "type" | "title" | "description">;
type Message<T> = ReactNode | ((value: T) => ReactNode);

export interface ToastPromiseMessages<T> {
  loading: ReactNode;
  success: Message<T>;
  error: Message<unknown>;
  description?: ReactNode;
  successDescription?: Message<T>;
  errorDescription?: Message<unknown>;
}
export interface ToastConfirmOptions extends Omit<ToastOptions, "title" | "description" | "action" | "actions"> {
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  confirmVariant?: ToastActionConfig["variant"];
  cancelVariant?: ToastActionConfig["variant"];
}
export interface ToastUndoOptions extends Omit<ToastOptions, "title" | "description" | "action" | "actions"> {
  undoLabel?: ReactNode;
}

const say = <T,>(message: Message<T>, value: T): ReactNode => (typeof message === "function" ? message(value) : message);
const typed = (type: ToastOptions["type"]) => (title: ReactNode, description?: ReactNode, options?: Extra) => toastStore.add({ ...options, type, title, description });

/** Shows a message from anywhere, inside a component or not. Returns its id. */
export const toast = Object.assign((options: ToastOptions) => toastStore.add(options), {
  success: typed("success"),
  error: typed("error"),
  warning: typed("warning"),
  info: typed("info"),
  /** Stays until it is updated or dismissed. */
  loading: typed("loading"),
  message: typed("default"),
  update: toastStore.update,
  /** Without an id it closes all of them. */
  dismiss(id?: string) {
    if (id === undefined) toastStore.closeAll();
    else toastStore.close(id);
  },
  /** One toast from loading to its result. The returned promise still rejects. */
  promise<T>(promise: Promise<T> | (() => Promise<T>), messages: ToastPromiseMessages<T>, options?: Extra): Promise<T> {
    const { duration, ...rest } = options ?? {};
    const id = toastStore.add({ ...rest, type: "loading", title: messages.loading, description: messages.description });
    const settle = <V,>(type: "success" | "error", title: Message<V>, description: Message<V>, value: V) =>
      toastStore.update(id, { type, title: say(title, value), description: say(description, value), duration });
    return (typeof promise === "function" ? promise() : promise).then(
      (value) => { settle("success", messages.success, messages.successDescription, value); return value; },
      (error: unknown) => { settle("error", messages.error, messages.errorDescription, error); throw error; },
    );
  },
  withAction: (title: ReactNode, description: ReactNode, action: ToastActionConfig, options?: Omit<ToastOptions, "title" | "description" | "action">) =>
    toastStore.add({ ...options, title, description, action }),
  withActions: (title: ReactNode, description: ReactNode, actions: ToastActions, options?: Omit<ToastOptions, "title" | "description" | "actions">) =>
    toastStore.add({ ...options, title, description, actions }),
  undo: (title: ReactNode, description: ReactNode, onUndo: () => void, { undoLabel = "Undo", ...options }: ToastUndoOptions = {}) =>
    toastStore.add({ type: "success", ...options, title, description, action: { label: undoLabel, variant: "secondary", onPress: onUndo } }),
  /** Asks without blocking and stays until it is answered. */
  confirm(title: ReactNode, description: ReactNode, onConfirm: () => void, onCancel?: () => void, options: ToastConfirmOptions = {}) {
    const { confirmLabel = "Confirm", cancelLabel = "Cancel", confirmVariant = "primary", cancelVariant = "ghost", ...rest } = options;
    return toastStore.add({
      type: "warning", id: createToastId(), duration: 0, ...rest, title, description,
      actions: {
        primary: { label: confirmLabel, variant: confirmVariant, onPress: onConfirm },
        secondary: { label: cancelLabel, variant: cancelVariant, onPress: () => onCancel?.() },
      },
    });
  },
});

export interface UseToastReturn {
  toasts: readonly ToastData[];
  toast: typeof toast;
  dismiss: (id?: string) => void;
  dismissAll: () => void;
}

/** The toasts on screen, for a component that lists or counts them. To show one, `toast` alone is enough. */
export function useToast(): UseToastReturn {
  const all = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot);
  return useMemo(() => ({ toasts: all.filter((entry) => !entry.closing), toast, dismiss: toast.dismiss, dismissAll: () => toast.dismiss() }), [all]);
}
