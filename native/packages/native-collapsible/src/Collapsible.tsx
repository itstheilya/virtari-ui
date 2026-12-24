import { createContext, useContext, useId, useMemo, type ReactNode, type Ref } from "react";
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { controlText } from "@virtari-packages/native-core";
import { Collapse, Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { composeHandlers, useControllableState, type ViewRef } from "@virtari-packages/native-utils";

interface CollapsibleContextValue { open: boolean; disabled: boolean; toggle: () => void; id: string }
const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);
function useCollapsible(part: string) {
  const context = useContext(CollapsibleContext);
  if (!context) throw new Error(`Virtari ${part} must be inside <Collapsible>.`);
  return context;
}

export interface CollapsibleProps extends Omit<ViewProps, "ref"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  ref?: Ref<ViewRef>;
}

/** One thing that opens and closes in place. */
export function Collapsible({ open: given, defaultOpen = false, onOpenChange, disabled = false, ...props }: CollapsibleProps) {
  const [open, setOpen] = useControllableState({ value: given, defaultValue: defaultOpen, onChange: onOpenChange });
  const id = useId();
  const value = useMemo(() => ({ open, disabled, id, toggle: () => setOpen((now) => !now) }), [open, disabled, id, setOpen]);
  return <CollapsibleContext.Provider value={value}><View {...props} /></CollapsibleContext.Provider>;
}

export type CollapsibleTriggerProps = PressableProps;

/** Opens and closes. Unstyled: use `asChild` with a Virtari `Button`. */
export function CollapsibleTrigger({ onPress, disabled, children, ...props }: CollapsibleTriggerProps) {
  const context = useCollapsible("CollapsibleTrigger");
  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={context.open}
      {...(Platform.OS === "web" ? { "aria-controls": context.id } : null)}
      {...props}
      disabled={disabled ?? context.disabled}
      onPress={composeHandlers(onPress, context.toggle)}
    >
      {typeof children === "function" || props.asChild ? children : controlText(children)}
    </Pressable>
  );
}

export interface CollapsibleContentProps {
  /** Keeps closed content mounted, so its state survives. */
  forceMount?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function CollapsibleContent({ forceMount, style, children }: CollapsibleContentProps) {
  const { open, id } = useCollapsible("CollapsibleContent");
  return <Collapse open={open} nativeID={id} forceMount={forceMount}><View style={style}>{controlText(children)}</View></Collapse>;
}
