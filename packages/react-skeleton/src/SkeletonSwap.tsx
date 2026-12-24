import { cn } from "@virtari-packages/utils";
import { useState, type ReactNode, type Ref } from "react";

export interface SkeletonSwapProps extends React.HTMLAttributes<HTMLDivElement> {
  /** While true the placeholder shows; when it turns false the content fades in over it. */
  loading: boolean;
  /** Skeletons laid out like the content they stand for. */
  placeholder: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Crossfades from a skeleton layout to the content that replaces it. */
export function SkeletonSwap({
  loading,
  placeholder,
  className,
  children,
  ref,
  ...props
}: SkeletonSwapProps) {
  const [wasLoading, setWasLoading] = useState(loading);
  const [leaving, setLeaving] = useState(false);
  const [swapped, setSwapped] = useState(false);
  if (wasLoading !== loading) {
    setWasLoading(loading);
    setLeaving(!loading);
    setSwapped(!loading);
  }

  return (
    <div
      ref={ref}
      className={cn("vds-skeleton-swap", className)}
      aria-busy={loading}
      data-swapped={swapped || undefined}
      {...props}
    >
      {!loading && <div className="vds-skeleton-swap-content">{children}</div>}
      {(loading || leaving) && (
        <div
          className="vds-skeleton-swap-placeholder"
          aria-hidden="true"
          data-leaving={leaving || undefined}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setLeaving(false);
          }}
        >
          {placeholder}
        </div>
      )}
    </div>
  );
}
