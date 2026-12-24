export {
  Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogBody, DialogFooter, DialogTitle, DialogDescription, DialogCloseIcon,
  type DialogProps, type DialogTriggerProps, type DialogCloseProps, type DialogContentProps, type DialogHeaderProps, type DialogBodyProps,
  type DialogTitleProps, type DialogDescriptionProps, type DialogCloseIconProps,
} from "./Dialog";
export type { DialogAnimation, DialogBackdrop, DialogHeaderVariant, DialogIntent, DialogSize } from "./Dialog.tokens";

/* Shared with AlertDialog and Drawer. Not for application code. */
export * from "./disclosure";
export { useModalArea, type ModalArea } from "./area";
export { ModalScroll, useScrollState, type ModalScrollProps, type ScrollState } from "./ModalScroll";
