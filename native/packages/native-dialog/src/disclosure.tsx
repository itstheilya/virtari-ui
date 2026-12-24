import { createContext, useCallback, useContext, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { controlText } from "@virtari-packages/native-core";
import { Pressable, Slot, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, useControllableState, type ViewRef } from "@virtari-packages/native-utils";

/** What a dialog or drawer and its trigger, title and close button share. */
export interface ModalContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: { current: ViewRef | null };
  titleId: string;
  descriptionId: string;
}
export const ModalContext = createContext<ModalContextValue | null>(null);

export function useModalContext(part: string): ModalContextValue {
  const context = useContext(ModalContext);
  if (!context) throw new Error(`Virtari: ${part} must be used inside its root, such as <Dialog> or <Drawer>.`);
  return context;
}

export interface ModalRootOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function useModalRoot({ open: controlled, defaultOpen = false, onOpenChange }: ModalRootOptions): ModalContextValue {
  const [open, setOpen] = useControllableState({ value: controlled, defaultValue: defaultOpen, onChange: onOpenChange });
  const triggerRef = useRef<ViewRef | null>(null);
  const id = useId();
  return useMemo(() => ({ open, setOpen, triggerRef, titleId: `${id}-title`, descriptionId: `${id}-description` }), [open, setOpen, id]);
}

export interface ModalTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}

function Press({ asChild, children, ref, ...props }: ModalTriggerProps & { ref?: Ref<ViewRef> }) {
  if (asChild) return <Slot {...props} ref={ref as Ref<unknown>}>{children}</Slot>;
  return <Pressable accessibilityRole="button" {...props} ref={ref}>{controlText(children)}</Pressable>;
}

/** Opens it. `asChild` puts the behaviour on your own button. */
export function ModalTrigger({ onPress, ref, accessibilityState, ...props }: ModalTriggerProps) {
  const { open, setOpen, triggerRef } = useModalContext("A trigger");
  const attach = useMemo(() => mergeRefs<ViewRef>(triggerRef, ref), [triggerRef, ref]);
  return (
    <Press
      {...props}
      ref={attach}
      accessibilityState={{ ...accessibilityState, expanded: open }}
      onPress={(event) => { onPress?.(event); if (!event?.defaultPrevented) setOpen(true); }}
    />
  );
}

/** Closes it. `asChild` puts the behaviour on your own button. */
export function ModalClose({ onPress, ...props }: ModalTriggerProps) {
  const { setOpen } = useModalContext("A close button");
  return <Press {...props} onPress={(event) => { onPress?.(event); if (!event?.defaultPrevented) setOpen(false); }} />;
}

/** Which sections are present, so each can take the padding its neighbours leave to it. */
export type Section = "title" | "description" | "header" | "body" | "footer" | "close";
export type Sections = Partial<Record<Section, number>>;
type Register = (section: Section) => () => void;
export const SectionContext = createContext<{ sections: Sections; register: Register }>({ sections: {}, register: () => () => {} });

export function useSections() {
  const [sections, set] = useState<Sections>({});
  const register = useCallback<Register>((section) => {
    const add = (by: number) => set((now) => ({ ...now, [section]: (now[section] ?? 0) + by }));
    add(1);
    return () => add(-1);
  }, []);
  return useMemo(() => ({ sections, register }), [sections, register]);
}

export function useSection(section: Section): Sections {
  const { sections, register } = useContext(SectionContext);
  useLayoutEffect(() => register(section), [register, section]);
  return sections;
}
