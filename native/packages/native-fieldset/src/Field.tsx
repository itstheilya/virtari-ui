import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, View, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import { ContentStyleContext, FieldContext, controlText, readableText, useField, useTheme, type FieldState } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Label, LabelScope, type LabelProps } from "@virtari-packages/native-label";
import { Collapse } from "@virtari-packages/native-primitives";
import { composeHandlers, mergeRefs, type ViewRef } from "@virtari-packages/native-utils";
import { FormScopePlaceProvider, useFormScopePlace } from "./formScope";
import { useTextStart } from "./textStart";
import { FIELD_LAYOUT, fieldTokens, type FieldLabelPlacement, type FieldMetaAlign, type FieldMetaLayout } from "./Fieldset.tokens";

export function hasFieldContent(value: ReactNode | undefined): boolean {
  if (Array.isArray(value)) return value.some(hasFieldContent);
  return value !== undefined && value !== null && typeof value !== "boolean" && value !== "";
}

type MetaKind = "description" | "error" | "counter";
interface MetaItem { kind: MetaKind; align: FieldMetaAlign; content: ReactNode }

function MetaText({ kind, end = false, children }: { kind: MetaKind; end?: boolean; children: ReactNode }) {
  const theme = useTheme();
  const tokens = fieldTokens(theme);
  const start = useTextStart();
  const value = useMemo(() => ({
    color: tokens[kind],
    ownsIcons: true, iconSize: tokens.errorIcon,
    text: [tokens.meta, kind === "counter" ? { fontVariant: ["tabular-nums" as const] } : null],
  }), [tokens, kind]);
  return <ContentStyleContext.Provider value={value}>{controlText(children, { style: { flexShrink: 1, textAlign: end ? (start === "left" ? "right" : "left") : start } })}</ContentStyleContext.Provider>;
}

export interface FieldMessageProps {
  /** The error. Nothing is drawn, and nothing is spoken, while it is empty. */
  children?: ReactNode;
  align?: FieldMetaAlign;
  /** Space above the words, which closes with them. */
  gap?: number;
  nativeID?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Error text under a control: it opens on a spring with an icon beside the words,
 * and a new error is announced politely, once, without interrupting.
 */
export function FieldMessage({ children, align = "start", gap, nativeID, style }: FieldMessageProps) {
  const theme = useTheme();
  const tokens = fieldTokens(theme);
  const shown = hasFieldContent(children);
  const words = shown ? readableText(children) : "";
  // Keeps the words on screen while the row closes.
  const last = useRef<ReactNode>(null);
  if (shown) last.current = children;
  const spoken = useRef(words);
  useEffect(() => {
    if (words === spoken.current) return;
    spoken.current = words;
    // Android and the web speak the live region. iOS has none, so it is told.
    if (words && Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(words, { queue: true });
  }, [words]);
  return (
    <View nativeID={nativeID} accessibilityLiveRegion="polite" aria-live="polite" style={[{ alignSelf: "stretch" }, style]}>
      <Collapse open={shown} spring="slide">
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: align === "end" ? "flex-end" : "flex-start", gap: tokens.errorIconGap, paddingTop: gap ?? tokens.metaGap }}>
          <MetaText kind="error" end={align === "end"}>
            <Icon icon={IconAlertCircle} size={tokens.errorIcon} stroke={2} style={{ marginTop: (tokens.meta.lineHeight - tokens.errorIcon) / 2 }} />
            {last.current}
          </MetaText>
        </View>
      </Collapse>
    </View>
  );
}

function MetaRow({ items, first }: { items: MetaItem[]; first: boolean }) {
  const tokens = fieldTokens(useTheme());
  if (!items.length) return null;
  // The error brings its own space, so an empty one leaves no gap behind.
  const lead = items.some((item) => item.kind !== "error");
  const slot = (align: FieldMetaAlign) => {
    const mine = items.filter((item) => item.align === align);
    if (!mine.length) return null;
    return (
      <View style={{ flexShrink: 1, flexGrow: align === "start" ? 1 : 0, alignItems: align === "end" ? "flex-end" : "flex-start", gap: tokens.metaRowGap }}>
        {mine.map((item) => (item.kind === "error"
          ? <FieldMessage key={item.kind} align={align} gap={lead ? 0 : first ? tokens.metaGap : tokens.metaRowGap}>{item.content}</FieldMessage>
          : <MetaText key={item.kind} kind={item.kind} end={align === "end"}>{item.content}</MetaText>))}
      </View>
    );
  };
  return <View style={{ flexDirection: "row", justifyContent: "space-between", gap: tokens.metaSlotGap, marginTop: lead ? tokens.metaGap : 0 }}>{slot("start")}{slot("end")}</View>;
}

export interface FieldProps extends Omit<ViewProps, "children" | "ref"> {
  children: ReactNode;
  label?: ReactNode;
  /** Helper words. Spoken as the control's hint. */
  description?: ReactNode;
  /** Error words. A field with an error is invalid unless `invalid` says otherwise. */
  error?: ReactNode;
  counter?: ReactNode;
  /** Sits between the control and the helper text, such as a strength meter. */
  afterControl?: ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Spoken with the hint of a required control, in the app's language. */
  requiredLabel?: string;
  /** `inline` puts the description, error and counter in one row. */
  metaLayout?: FieldMetaLayout;
  descriptionAlign?: FieldMetaAlign;
  errorAlign?: FieldMetaAlign;
  counterAlign?: FieldMetaAlign;
  labelProps?: Omit<LabelProps, "children">;
  /** `side` puts the label beside the control; `auto` does so only while the field itself is wide enough. Default `top`. */
  labelPlacement?: FieldLabelPlacement;
  controlStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/**
 * Label, control, helper text, error and counter as one unit. The control inside
 * reads its name, hint and state from here, so it needs no wiring of its own.
 */
export function Field({
  children, label, description, error, counter, afterControl, invalid, required = false, disabled, readOnly, requiredLabel = "required",
  metaLayout = "stacked", descriptionAlign = "start", errorAlign = "start", counterAlign = "end", labelProps, labelPlacement = "top", controlStyle, style, onLayout, ref, ...props
}: FieldProps) {
  const theme = useTheme();
  const tokens = fieldTokens(theme);
  const parent = useField();
  const labelId = useId();
  const failed = hasFieldContent(error);
  const isInvalid = invalid ?? (failed || (parent?.invalid ?? false));
  const isDisabled = disabled ?? parent?.disabled ?? false;
  const isReadOnly = readOnly ?? parent?.readOnly ?? false;
  const labelWords = hasFieldContent(label) ? readableText(label) : "";
  const hint = [failed ? readableText(error) : "", hasFieldContent(description) ? readableText(description) : "", required ? requiredLabel : ""]
    .filter(Boolean).join(" ");

  const field = useMemo<FieldState>(() => ({
    labelId: labelWords ? labelId : undefined,
    label: labelWords || undefined,
    description: hint || undefined,
    invalid: isInvalid,
    required,
    disabled: isDisabled,
    readOnly: isReadOnly,
  }), [labelId, labelWords, hint, isInvalid, required, isDisabled, isReadOnly]);

  const root = useRef<ViewRef>(null);
  const place = useFormScopePlace(() => root.current, isInvalid, [labelWords, failed ? readableText(error) : ""].filter(Boolean).join(". "));
  // Measured only when asked, and never by the window: a field may sit in a narrow column of a wide screen.
  const [wide, setWide] = useState(false);
  const beside = hasFieldContent(label) && (labelPlacement === "side" || (labelPlacement === "auto" && wide));
  const measure = labelPlacement === "auto" ? (event: LayoutChangeEvent) => setWide(event.nativeEvent.layout.width >= FIELD_LAYOUT.side) : undefined;

  const items = {
    description: hasFieldContent(description) ? { kind: "description" as const, align: descriptionAlign, content: description } : null,
    counter: hasFieldContent(counter) ? { kind: "counter" as const, align: counterAlign, content: counter } : null,
    // Always there, so the live region exists before the first error arrives.
    error: { kind: "error" as const, align: errorAlign, content: error },
  };
  const present = (list: Array<MetaItem | null>) => list.filter((item): item is MetaItem => item !== null);
  const rows = metaLayout === "inline"
    ? [present([items.description, items.error, items.counter])]
    : [present([items.description, items.counter]), [items.error]].filter((row) => row.length);

  // One tree for both shapes, so what was typed survives a rotation that moves the label.
  return (
    <LabelScope>
      <View {...props} ref={mergeRefs(root, ref)} onLayout={composeHandlers(onLayout, measure)} style={[beside ? { flexDirection: "row", alignItems: "flex-start", gap: tokens.sideGap } : null, style]}>
        {hasFieldContent(label) ? (
          <View style={beside ? { width: FIELD_LAYOUT.label, maxWidth: FIELD_LAYOUT.labelMax, minHeight: tokens.sideLabelHeight, justifyContent: "center" } : { marginBottom: tokens.labelGap }}>
            <Label nativeID={labelId} required={required} disabled={isDisabled} invalid={isInvalid} {...labelProps}>{label}</Label>
          </View>
        ) : null}
        <View style={beside ? { flex: 1, minWidth: 0 } : null}>
          <FormScopePlaceProvider value={place}>
            <FieldContext.Provider value={field}>
              <View style={controlStyle}>{children}</View>
            </FieldContext.Provider>
          </FormScopePlaceProvider>
          {hasFieldContent(afterControl) ? <View style={{ marginTop: tokens.metaGap }}>{afterControl}</View> : null}
          <View style={isDisabled ? { opacity: theme.opacity.disabled } : null}>
            {rows.map((row, index) => <MetaRow key={index} items={row} first={index === 0} />)}
          </View>
        </View>
      </View>
    </LabelScope>
  );
}
