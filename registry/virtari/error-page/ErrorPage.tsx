import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useEffect, useRef, type DetailsHTMLAttributes, type ElementType, type HTMLAttributes, type ReactNode, type Ref } from "react";

/** `screen` is at least as tall as the window. `region` fills the space its parent has left. */
export type ErrorPageFill = "screen" | "region";

export interface ErrorPageProps extends HTMLAttributes<HTMLElement> {
  fill?: ErrorPageFill;
  /** Root element. `main` for a whole screen, `section` for a region. */
  as?: ElementType;
  /**
   * Moves focus to the title when the page appears, so a screen reader reads it
   * and the keyboard starts there. For an error that replaces what a person was
   * using; leave it off when the browser itself loaded the page.
   */
  focusOnMount?: boolean;
  /** Stays at the bottom without moving the message off center: `ErrorPageDetails`, a status link. */
  footer?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/** A whole page, or a whole region, that says what went wrong and what to do next. */
export function ErrorPage({ fill = "screen", as, focusOnMount = false, footer, className, children, ref, ...props }: ErrorPageProps) {
  const Tag = as ?? (fill === "screen" ? "main" : "section");
  const root = useRef<HTMLElement>(null);
  const composedRef = useComposedRefs(ref, root);
  useEffect(() => {
    if (focusOnMount) root.current?.querySelector<HTMLElement>(".vds-error-page-title")?.focus({ preventScroll: true });
  }, [focusOnMount]);

  return (
    <Tag {...props} ref={composedRef} className={cn("vds-error-page", className)} data-fill={fill}>
      <div className="vds-error-page-body">{children}</div>
      <div className="vds-error-page-footer">{footer}</div>
    </Tag>
  );
}

export interface ErrorPageMediaProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** The picture above the words: an `ErrorPageArt`, an icon or an image. Hidden from screen readers. */
export function ErrorPageMedia({ className, ...props }: ErrorPageMediaProps) {
  return <div aria-hidden="true" className={cn("vds-error-page-media", className)} {...props} />;
}

export interface ErrorPageCodeProps extends HTMLAttributes<HTMLParagraphElement> {
  ref?: Ref<HTMLParagraphElement>;
}

/** The status, small, above the title: "Error 404". */
export function ErrorPageCode({ className, ...props }: ErrorPageCodeProps) {
  return <p className={cn("vds-error-page-code", className)} {...props} />;
}

export interface ErrorPageTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level. 1 for a whole screen, 2 inside a page that has its own title. */
  level?: 1 | 2 | 3;
  ref?: Ref<HTMLHeadingElement>;
}

export function ErrorPageTitle({ level = 1, className, ...props }: ErrorPageTitleProps) {
  const Tag = `h${level}` as const;
  return <Tag tabIndex={-1} className={cn("vds-error-page-title vds-bidi", className)} {...props} dir={props.dir ?? "auto"} />;
}

export interface ErrorPageDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  ref?: Ref<HTMLParagraphElement>;
}

export function ErrorPageDescription({ className, ...props }: ErrorPageDescriptionProps) {
  return <p className={cn("vds-error-page-description vds-bidi", className)} {...props} dir={props.dir ?? "auto"} />;
}

export interface ErrorPageActionsProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** One solid button that gets the person moving again, and at most one quieter one. */
export function ErrorPageActions({ className, ...props }: ErrorPageActionsProps) {
  return <div className={cn("vds-error-page-actions", className)} {...props} />;
}

export interface ErrorPageDetailsProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
  /** The words on the control that opens it. */
  summary: ReactNode;
  ref?: Ref<HTMLDetailsElement>;
}

/** Technical details, closed at first. Uses the browser's own disclosure, so it opens even when scripts have failed. */
export function ErrorPageDetails({ summary, className, children, ...props }: ErrorPageDetailsProps) {
  return (
    <details className={cn("vds-error-page-details", className)} {...props}>
      <summary className="vds-error-page-summary">
        <svg className="vds-error-page-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="m6 4 4 4-4 4" />
        </svg>
        {summary}
      </summary>
      <div className="vds-error-page-details-content">{children}</div>
    </details>
  );
}
