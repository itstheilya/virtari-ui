import { useMemo, type ReactNode } from "react";
import { readableText, useTheme } from "@virtari-packages/native-core";
import { Sheet } from "@virtari-packages/native-select";
import { useEvent } from "@virtari-packages/native-utils";
import { CommandProvider, DialogContext, type CommandProviderProps } from "./Command";

export interface CommandDialogProps extends CommandProviderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** The title is spoken but not drawn. Default true. */
  hideTitle?: boolean;
  cancelLabel?: string;
  closeLabel?: string;
}

/** The palette over the page: a sheet in a compact window, a panel in the middle of a wider one. The keyboard is up at once, and each visit starts empty. */
export function CommandDialog({ open, onOpenChange, title = "Command palette", description, hideTitle = true, cancelLabel = "Cancel", closeLabel, children, ...props }: CommandDialogProps) {
  const theme = useTheme();
  const cancel = useEvent(() => onOpenChange(false));
  const dialog = useMemo(() => ({ cancel, cancelLabel }), [cancel, cancelLabel]);
  return (
    <Sheet open={open} onDismiss={cancel} title={title} description={description} hideTitle={hideTitle} accessibilityLabel={readableText(title)} closeLabel={closeLabel} width={theme.layout.surfaceWidthMd} tall>
      <DialogContext.Provider value={hideTitle ? dialog : null}><CommandProvider {...props}>{children}</CommandProvider></DialogContext.Provider>
    </Sheet>
  );
}
