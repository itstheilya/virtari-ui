import type { ReactNode } from "react";

export type ToastType = "success" | "error" | "warning" | "info" | "loading" | "default";
/** `left` and `right` are the start and end side, so they swap in right-to-left. A phone uses its full width for all three. */
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
export type ToastActionVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
/** `parallel`: every toast counts down. `sequential`: only the front one does, and the next starts when it gets there. */
export type ToastTimerMode = "parallel" | "sequential";

export interface ToastActionConfig {
  label: ReactNode;
  onPress: () => void;
  variant?: ToastActionVariant;
  /** Default true. */
  closeOnPress?: boolean;
}
export interface ToastActions { primary?: ToastActionConfig; secondary?: ToastActionConfig }

export interface ToastOptions {
  /** The same id replaces the toast that has it. */
  id?: string;
  type?: ToastType;
  title?: ReactNode;
  description?: ReactNode;
  action?: ToastActionConfig;
  actions?: ToastActions;
  /** Milliseconds, 0 to stay. Without it: 4 seconds, 8 for an error, 10 with an action, and loading stays. */
  duration?: number;
  /** Close button and swipe. Default true. */
  dismissible?: boolean;
  icon?: ReactNode | false;
}
export interface ToastData extends Omit<ToastOptions, "id" | "type" | "duration" | "dismissible"> {
  id: string;
  type: ToastType;
  duration: number;
  dismissible: boolean;
  createdAt: number;
  /** On its way out. */
  closing: boolean;
}
