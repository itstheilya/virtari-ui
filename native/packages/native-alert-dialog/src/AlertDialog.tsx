import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { Platform } from "react-native";
import { Button, type ButtonProps } from "@virtari-packages/native-button";
import {
  Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, ModalClose,
  type DialogContentProps, type DialogIntent, type DialogProps,
} from "@virtari-packages/native-dialog";
import { mergeRefs, type ViewRef } from "@virtari-packages/native-utils";

const IntentContext = createContext<DialogIntent>("destructive");

export type AlertDialogProps = DialogProps;
export const AlertDialog = Dialog;
export const AlertDialogTrigger = DialogTrigger;
export const AlertDialogHeader = DialogHeader;
export const AlertDialogBody = DialogBody;
export const AlertDialogFooter = DialogFooter;
export const AlertDialogTitle = DialogTitle;
export const AlertDialogDescription = DialogDescription;

export interface AlertDialogContentProps extends Omit<DialogContentProps, "role" | "showCloseButton" | "closeButtonLabel" | "preventCloseOnOutsideClick" | "preventCloseOnEscape"> {}

/** A question that has to be answered. A tap outside does nothing. Back and Escape cancel. */
export function AlertDialogContent({ intent = "destructive", children, ...props }: AlertDialogContentProps) {
  return (
    <DialogContent {...props} role="alertdialog" intent={intent} preventCloseOnOutsideClick>
      <IntentContext.Provider value={intent}>{children}</IntentContext.Provider>
    </DialogContent>
  );
}

export interface AlertDialogActionProps extends ButtonProps {
  /** Puts the behaviour on your own button. */
  asChild?: boolean;
  children?: ReactNode;
}

const ACTION_COLOR = { default: "primary", destructive: "danger", warning: "warning", success: "success", info: "info" } as const;

/** Runs `onPress`, then closes. A button in the color of the intent. */
export function AlertDialogAction({ asChild = false, onPress, children, ...props }: AlertDialogActionProps) {
  const intent = useContext(IntentContext);
  return <ModalClose asChild onPress={onPress ?? undefined}>{asChild ? children : <Button color={ACTION_COLOR[intent]} {...props}>{children}</Button>}</ModalClose>;
}

/** The safe way out. It has keyboard focus when the dialog opens. */
export function AlertDialogCancel({ asChild = false, onPress, children, ref, ...props }: AlertDialogActionProps) {
  const own = useRef<ViewRef>(null);
  useEffect(() => { if (Platform.OS === "web") (own.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true }); }, []);
  return (
    <ModalClose asChild ref={mergeRefs(own, ref)} onPress={onPress ?? undefined}>
      {asChild ? children : <Button color="contrast" variant="soft" {...props}>{children}</Button>}
    </ModalClose>
  );
}
