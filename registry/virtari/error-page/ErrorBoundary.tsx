import { Component, type ErrorInfo, type ReactNode } from "react";

export interface ErrorBoundaryFallbackProps {
  error: unknown;
  /** Clears the error and renders the children again. */
  reset: () => void;
}

export interface ErrorBoundaryProps {
  children?: ReactNode;
  /** What to show in place of the children, usually an `ErrorPage`. */
  fallback: ReactNode | ((props: ErrorBoundaryFallbackProps) => ReactNode);
  /** Called once per caught error. Send it to the error log here. */
  onError?: (error: unknown, info: ErrorInfo) => void;
  /** Called by `reset`, before the children render again. Clear the state that broke here. */
  onReset?: () => void;
  /** When one of these changes, the error clears by itself. Pass the current route. */
  resetKeys?: readonly unknown[];
}

interface ErrorBoundaryState {
  failed: boolean;
  error: unknown;
}

const HEALTHY: ErrorBoundaryState = { failed: false, error: undefined };

function changed(before: readonly unknown[] = [], after: readonly unknown[] = []) {
  return before.length !== after.length || before.some((key, index) => !Object.is(key, after[index]));
}

/** Catches an error thrown while its children render and shows `fallback` in their place. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state = HEALTHY;

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { failed: true, error };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(previousProps: ErrorBoundaryProps, previousState: ErrorBoundaryState) {
    // An error thrown by the very change of a key must stay on screen, or it would loop.
    if (this.state.failed && previousState.failed && changed(previousProps.resetKeys, this.props.resetKeys)) this.setState(HEALTHY);
  }

  reset = () => {
    if (!this.state.failed) return;
    this.props.onReset?.();
    this.setState(HEALTHY);
  };

  render() {
    if (!this.state.failed) return this.props.children;
    const { fallback } = this.props;
    return typeof fallback === "function" ? fallback({ error: this.state.error, reset: this.reset }) : fallback;
  }
}
