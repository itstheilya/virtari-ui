import { cn } from "@virtari-packages/utils";
import { useCallback, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Button, type ButtonSize } from "@virtari-packages/react-button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@virtari-packages/react-dialog";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
} from "@virtari-packages/react-drawer";
import type { DatePickerSize } from "./context";

export type MobilePickerPresentation = "drawer" | "dialog";
export type MobilePickerSizeMode = "content" | "full";
export type PickerOverlayMode = "auto" | "popover" | "drawer" | "dialog";
export type PickerDialogSize = "sm" | "md" | "lg" | "xl";

const MOBILE_BREAKPOINT = 42;
const TWO_MONTH_BREAKPOINT: Record<DatePickerSize, number> = {
  "2xs": 34,
  xs: 34,
  sm: 38,
  md: 43,
  lg: 47,
  xl: 51,
  "2xl": 55,
};

function subscribeToMedia(query: string, onChange: () => void) {
  const list = window.matchMedia(query);
  if ("addEventListener" in list) {
    list.addEventListener("change", onChange);
    return () => list.removeEventListener("change", onChange);
  }

  const legacyList = list as MediaQueryList & {
    addListener?: (listener: () => void) => void;
    removeListener?: (listener: () => void) => void;
  };
  legacyList.addListener?.(onChange);
  return () => legacyList.removeListener?.(onChange);
}

/** Hydrates with the server's value, then follows the viewport. */
function useMedia(query: string, serverValue: boolean) {
  const subscribe = useCallback(
    (onChange: () => void) => subscribeToMedia(query, onChange),
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export function useIsMobileViewport() {
  return useMedia(`(max-width: ${MOBILE_BREAKPOINT}rem)`, false);
}

export function useResponsiveCalendarMonthCount(
  size: DatePickerSize,
  forceSingleMonth = false,
): 1 | 2 {
  const hasRoomForTwo = useMedia(
    `(min-width: ${TWO_MONTH_BREAKPOINT[size]}rem)`,
    true,
  );
  return forceSingleMonth || !hasRoomForTwo ? 1 : 2;
}

/**
 * The overlays are anchored rather than opened by an overlay trigger part, so
 * they have no element to return focus to. Clicking elsewhere keeps the new
 * focus target.
 */
export function useFocusReturn(getTarget: () => HTMLElement | null | undefined) {
  const interactedOutside = useRef(false);
  return {
    onInteractOutside: () => {
      interactedOutside.current = true;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      if (!interactedOutside.current) getTarget()?.focus();
      interactedOutside.current = false;
    },
  };
}

/**
 * Lets the part that opens a picker close it again. Pressing that part is a
 * press outside the popover, which closes it before the click arrives, so the
 * click goes by whether the popover was open when the press began.
 */
export function useOpenToggle(open: boolean, setOpen: (open: boolean) => void) {
  const openAtPress = useRef<boolean | null>(null);
  const forget = () => {
    openAtPress.current = null;
  };
  return {
    pressProps: {
      onPointerDownCapture: () => {
        openAtPress.current = open;
      },
      onPointerCancelCapture: forget,
      onKeyDownCapture: forget,
    },
    toggle: () => {
      setOpen(!(openAtPress.current ?? open));
      forget();
    },
  };
}

/**
 * Moves focus into an opened picker popover: the calendar's day, or the
 * selected value of the first time wheel. The calendar also focuses its day
 * while it mounts, but that is before the popover owns focus, so a dialog
 * around the picker pulls focus back to the field.
 */
export function focusPickerOnOpen(event: Event) {
  event.preventDefault();
  const content = event.currentTarget as HTMLElement | null;
  (
    content?.querySelector<HTMLElement>('.vds-calendar-months [tabindex="0"]') ??
    content?.querySelector<HTMLElement>('[role="option"][tabindex="0"]')
  )?.focus({ preventScroll: true });
}

/**
 * Focuses the sheet itself instead of its first field, which would raise the
 * phone keyboard. Focus still has to enter the modal sheet, or Tab and screen
 * readers stay on the page behind it.
 */
function focusSurfaceOnOpen(event: Event) {
  event.preventDefault();
  (event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true });
}

interface PickerActionBarProps {
  onApply: () => void;
  onCancel: () => void;
  applyDisabled?: boolean;
  applyLabel?: ReactNode;
  cancelLabel?: ReactNode;
  buttonSize?: ButtonSize;
  className?: string;
}

export function PickerActionBar({
  onApply,
  onCancel,
  applyDisabled,
  applyLabel = "Apply",
  cancelLabel = "Cancel",
  buttonSize = "md",
  className,
}: PickerActionBarProps) {
  return (
    <div className={cn("vds-picker-action-bar", className)}>
      <Button
        type="button"
        color="contrast"
        variant="soft"
        size={buttonSize}
        onClick={onCancel}
      >
        {cancelLabel}
      </Button>
      <Button
        type="button"
        size={buttonSize}
        onClick={onApply}
        disabled={applyDisabled}
      >
        {applyLabel}
      </Button>
    </div>
  );
}

interface MobilePickerSurfaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  leadingAction?: ReactNode;
  trailingAction?: ReactNode;
  presentation?: MobilePickerPresentation;
  sizeMode?: MobilePickerSizeMode;
  /** Dialog size when `presentation === "dialog"` and `sizeMode !== "full"`.
   * Controls how wide the desktop dialog renders. */
  dialogSize?: PickerDialogSize;
  className?: string;
  bodyClassName?: string;
  footerClassName?: string;
  children: ReactNode;
  footer?: ReactNode;
  dir?: "ltr" | "rtl";
  onCloseAutoFocus?: (event: Event) => void;
}

export function MobilePickerSurface({
  open,
  onOpenChange,
  title,
  description,
  leadingAction,
  trailingAction,
  presentation = "drawer",
  sizeMode = "content",
  dialogSize = "sm",
  className,
  bodyClassName,
  footerClassName,
  children,
  footer,
  dir,
  onCloseAutoFocus,
}: MobilePickerSurfaceProps) {
  if (presentation === "dialog") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          size={sizeMode === "full" ? "full" : dialogSize}
          responsive
          backdrop="blur"
          className={cn("vds-picker-mobile-surface", "vds-picker-mobile-dialog", className)}
          onOpenAutoFocus={focusSurfaceOnOpen}
          dir={dir}
          data-vds-dir=""
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DialogHeader variant="bordered" className="vds-picker-mobile-header">
            <div className="vds-picker-mobile-header-main">
              <div
                className="vds-picker-mobile-header-slot"
                data-slot="leading"
                data-empty={leadingAction ? undefined : "true"}
              >
                {leadingAction}
              </div>
              <div className="vds-picker-mobile-header-copy">
                <DialogTitle className="vds-picker-mobile-header-title">{title}</DialogTitle>
                {description ? (
                  <DialogDescription className="vds-picker-mobile-header-description">
                    {description}
                  </DialogDescription>
                ) : null}
              </div>
              <div
                className="vds-picker-mobile-header-slot"
                data-slot="trailing"
                data-empty={trailingAction ? undefined : "true"}
              >
                {trailingAction}
              </div>
            </div>
          </DialogHeader>
          <DialogBody className={cn("vds-picker-mobile-body", bodyClassName)}>
            {children}
          </DialogBody>
          {footer ? (
            <DialogFooter className={cn("vds-picker-mobile-footer", footerClassName)}>
              {footer}
            </DialogFooter>
          ) : null}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      direction="bottom"
      sizeMode={sizeMode === "full" ? "full" : "adaptive"}
    >
      <DrawerContent
        className={cn("vds-picker-mobile-surface", "vds-picker-mobile-drawer", className)}
        onOpenAutoFocus={focusSurfaceOnOpen}
        dir={dir}
        data-vds-dir=""
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <DrawerHandle />
        <DrawerHeader variant="bordered" className="vds-picker-mobile-header">
          <div className="vds-picker-mobile-header-main">
            <div
              className="vds-picker-mobile-header-slot"
              data-slot="leading"
              data-empty={leadingAction ? undefined : "true"}
            >
              {leadingAction}
            </div>
            <div className="vds-picker-mobile-header-copy">
              <DrawerTitle className="vds-picker-mobile-header-title">{title}</DrawerTitle>
              {description ? (
                <DrawerDescription className="vds-picker-mobile-header-description">
                  {description}
                </DrawerDescription>
              ) : null}
            </div>
            <div
              className="vds-picker-mobile-header-slot"
              data-slot="trailing"
              data-empty={trailingAction ? undefined : "true"}
            >
              {trailingAction}
            </div>
          </div>
        </DrawerHeader>
        <DrawerBody className={cn("vds-picker-mobile-body", bodyClassName)}>
          {children}
        </DrawerBody>
        {footer ? (
          <DrawerFooter className={cn("vds-picker-mobile-footer", footerClassName)}>
            {footer}
          </DrawerFooter>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
