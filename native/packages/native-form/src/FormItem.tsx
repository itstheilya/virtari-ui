import { Children, createContext, isValidElement, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Text, View, type LayoutChangeEvent, type TextProps, type ViewProps } from "react-native";
import { FieldContext, readableText, useTheme, type FieldState } from "@virtari-packages/native-core";
import {
  FIELD_LAYOUT, FieldMessage, FormScopePlaceProvider, hasFieldContent, useFormScopePlace, useTextStart, type FieldLabelPlacement, type FieldMessageProps,
} from "@virtari-packages/native-fieldset";
import { Label, LabelScope, type LabelProps } from "@virtari-packages/native-label";
import { composeHandlers, mergeRefs, type TextRef, type ViewRef } from "@virtari-packages/native-utils";
import { FormFieldContext, FormItemContext, FormMethodsContext, type FormItemContextValue } from "./context";
import { formTokens, type FormItemOrientation } from "./Form.tokens";
import { useFormChanges, useFormField } from "./use-form-field";

const NO_METHODS = {};

/** `side`: the label is in its own column beside the rest. */
type Shape = FormItemOrientation | "side";
const OrientationContext = createContext<Shape>("vertical");

export interface FormItemProps extends Omit<ViewProps, "ref"> {
  /** `horizontal` puts the label and one compact control, such as a switch, in a row. */
  orientation?: FormItemOrientation;
  /** For a vertical item: `side` puts the label beside the control, `auto` only while the item itself is wide enough. Default `top`. */
  labelPlacement?: FieldLabelPlacement;
  required?: boolean;
  disabled?: boolean;
  /** Spoken with the hint of a required control, in the app's language. */
  requiredLabel?: string;
  ref?: Ref<ViewRef>;
}

/** One field of a form: its label, control, description and message. */
export function FormItem({
  orientation = "vertical", labelPlacement = "top", required = false, disabled = false, requiredLabel = "required", style, children, onLayout, ref, ...props
}: FormItemProps) {
  const id = useId();
  const tokens = formTokens(useTheme());
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const value = useMemo<FormItemContextValue>(
    () => ({ id, required, disabled, requiredLabel, label, description, message, setLabel, setDescription, setMessage }),
    [id, required, disabled, requiredLabel, label, description, message],
  );
  // Read here as well, so the form can find the item of the first error whatever control it holds.
  const name = useContext(FormFieldContext)?.name;
  const methods = useContext(FormMethodsContext)?.methods;
  useFormChanges(methods ?? NO_METHODS, name ?? "");
  const failure = name === undefined ? undefined : methods?.getFieldState?.(name, methods.formState)?.error;
  const root = useRef<ViewRef>(null);
  const place = useFormScopePlace(() => root.current, Boolean(failure), [label, failure?.message ?? message].filter(Boolean).join(". "));

  const row = orientation === "horizontal";
  const [wide, setWide] = useState(false);
  const beside = !row && (labelPlacement === "side" || (labelPlacement === "auto" && wide));
  const measure = !row && labelPlacement === "auto" ? (event: LayoutChangeEvent) => setWide(event.nativeEvent.layout.width >= FIELD_LAYOUT.side) : undefined;
  // The labels go in one box and the rest in another, in both shapes, so nothing remounts when the shape changes.
  const parts = Children.toArray(children);
  const isLabel = (child: ReactNode) => isValidElement(child) && child.type === FormLabel;
  const labels = parts.filter(isLabel);
  return (
    <FormItemContext.Provider value={value}>
      <OrientationContext.Provider value={beside ? "side" : orientation}>
        <FormScopePlaceProvider value={place}>
          <LabelScope>
            {row ? (
              <View {...props} ref={mergeRefs(root, ref)} onLayout={onLayout} style={[{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }, style]}>{children}</View>
            ) : (
              <View {...props} ref={mergeRefs(root, ref)} onLayout={composeHandlers(onLayout, measure)} style={[beside ? { flexDirection: "row", alignItems: "flex-start", gap: tokens.sideGap } : null, style]}>
                {labels.length ? (
                  <View style={beside ? { width: FIELD_LAYOUT.label, maxWidth: FIELD_LAYOUT.labelMax, minHeight: tokens.sideLabelHeight, justifyContent: "center" } : null}>{labels}</View>
                ) : null}
                <View style={beside ? { flex: 1, minWidth: 0 } : null}>{parts.filter((child) => !isLabel(child))}</View>
              </View>
            )}
          </LabelScope>
        </FormScopePlaceProvider>
      </OrientationContext.Provider>
    </FormItemContext.Provider>
  );
}

function useItem() {
  const item = useContext(FormItemContext);
  if (!item) throw new Error("Form parts must be used within <FormItem>.");
  return item;
}

/** Tells the item what a part says, so the control can speak it. */
function useWords(set: (words: string) => void, words: string) {
  useEffect(() => {
    set(words);
    return () => set("");
  }, [set, words]);
}

export type FormLabelProps = LabelProps;

export function FormLabel({ style, children, ...props }: FormLabelProps) {
  const theme = useTheme();
  const tokens = formTokens(theme);
  const item = useItem();
  const shape = useContext(OrientationContext);
  const row = shape === "horizontal";
  const { error, formLabelId } = useFormField();
  useWords(item.setLabel, readableText(children));
  return (
    <Label
      nativeID={formLabelId}
      required={item.required}
      disabled={item.disabled}
      invalid={Boolean(error)}
      {...props}
      style={[row ? { flex: 1, marginEnd: tokens.rowGap } : shape === "side" ? null : { marginBottom: tokens.itemGap }, style]}
    >
      {children}
    </Label>
  );
}

export interface FormControlProps { children?: ReactNode }

/** Gives the control inside its name, hint and state. The control reads them itself, so any Virtari control works. */
export function FormControl({ children }: FormControlProps) {
  const item = useItem();
  const { error, formLabelId } = useFormField();
  const failure = error?.message ?? item.message;
  const hint = [failure, item.description, item.required ? item.requiredLabel : ""].filter(Boolean).join(" ");
  const field = useMemo<FieldState>(() => ({
    labelId: item.label ? formLabelId : undefined,
    label: item.label || undefined,
    description: hint || undefined,
    invalid: Boolean(error),
    required: item.required,
    disabled: item.disabled,
  }), [item.label, item.required, item.disabled, formLabelId, hint, error]);
  return <FieldContext.Provider value={field}>{children}</FieldContext.Provider>;
}

export interface FormDescriptionProps extends Omit<TextProps, "ref"> {
  ref?: Ref<TextRef>;
}

export function FormDescription({ style, children, ref, ...props }: FormDescriptionProps) {
  const theme = useTheme();
  const tokens = formTokens(theme);
  const item = useItem();
  const row = useContext(OrientationContext) === "horizontal";
  const textAlign = useTextStart();
  useWords(item.setDescription, readableText(children));
  return (
    <Text {...props} ref={ref} style={[tokens.description.type, { color: tokens.description.color, marginTop: tokens.itemGap, textAlign }, row ? { width: "100%" } : null, style]}>
      {children}
    </Text>
  );
}

export interface FormMessageProps extends Omit<FieldMessageProps, "children"> {
  /** Shown in place of the form's own error. Without either, nothing is drawn. */
  children?: ReactNode;
}

/** The field's error. It opens when there is one, and is announced politely. */
export function FormMessage({ children, style, ...props }: FormMessageProps) {
  const item = useItem();
  const row = useContext(OrientationContext) === "horizontal";
  const { error } = useFormField();
  const body = hasFieldContent(children) ? children : error?.message ? String(error.message) : null;
  useWords(item.setMessage, hasFieldContent(children) ? readableText(children) : "");
  return <FieldMessage {...props} style={[row ? { width: "100%" } : null, style]}>{body}</FieldMessage>;
}
