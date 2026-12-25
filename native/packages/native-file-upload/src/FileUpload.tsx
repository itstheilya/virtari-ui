import { useMemo, useRef, useState, type Ref } from "react";
import { AccessibilityInfo, View, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { getDocumentAsync } from "expo-document-picker";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import IconUpload from "@tabler/icons-react-native/IconUpload";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ControlGlass, useFieldControl, useGlassTheme, useTheme, useCorner, type FieldControlProps } from "@virtari-packages/native-core";
import { Button, type ButtonProps } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, Slot, fieldFrameStyle, useFieldGlass } from "@virtari-packages/native-primitives";
import { composeHandlers, useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { FileUploadColumnsContext, FileUploadContext, useFileUploadContext } from "./context";
import { FileUploadItem } from "./FileUploadItem";
import { FILE } from "./FileUpload.tokens";
import { defaultLabels, type FileUploadLabels } from "./labels";
import type { FileAccept, FileRejection, UploadFile } from "./types";
import { mimeTypes, sortFiles } from "./validate";

const NONE: UploadFile[] = [];

export interface FileUploadRootProps extends Omit<ViewProps, "ref" | "style">, Pick<FieldControlProps, "disabled" | "readOnly"> {
  accept?: FileAccept;
  /** Bytes. */
  maxSize?: number;
  minSize?: number;
  /** With `multiple`. Files over the limit are rejected, the ones that fit are kept. */
  maxFiles?: number;
  multiple?: boolean;
  files?: UploadFile[];
  defaultFiles?: UploadFile[];
  onFilesChange?: (files: UploadFile[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
  /** Replaces the system document picker, for a photo library or a camera. Return null when it was cancelled. */
  pick?: (options: { types: string[]; multiple: boolean }) => Promise<UploadFile[] | null>;
  /** The picker itself failed. */
  onPickError?: (error: unknown) => void;
  labels?: Partial<FileUploadLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const pickDocuments: NonNullable<FileUploadRootProps["pick"]> = async ({ types, multiple }) => {
  // A copy in the app's cache, because the original address stops being readable when the picker closes.
  const result = await getDocumentAsync({ type: types, multiple, copyToCacheDirectory: true });
  return result.canceled ? null : result.assets.map(({ uri, name, mimeType, size, lastModified, file }) => ({ uri, name, type: mimeType ?? "", size, lastModified, file }));
};

function useFileUpload({
  accept, maxSize, minSize, maxFiles, multiple = false, disabled: ownDisabled, readOnly: ownReadOnly, files: given, defaultFiles = NONE,
  onFilesChange, onReject, pick = pickDocuments, onPickError, labels: ownLabels,
}: FileUploadRootProps) {
  const field = useFieldControl({ disabled: ownDisabled, readOnly: ownReadOnly });
  const disabled = field.disabled || field.readOnly;
  const labels = useMemo(() => ({ ...defaultLabels, ...ownLabels }), [ownLabels]);
  const [files, setFiles] = useControllableState<UploadFile[]>({ value: given, defaultValue: defaultFiles, onChange: onFilesChange });
  const [rejections, setRejections] = useState<readonly FileRejection[]>([]);
  const [picking, setPicking] = useState(false);
  const busy = useRef(false);

  const add = useEvent((picked: UploadFile[]) => {
    const fresh = picked.filter((file) => !files.some((known) => known.uri === file.uri));
    const limit = multiple ? maxFiles ?? Infinity : 1;
    const { accepted, rejected } = sortFiles(fresh, { accept, minSize, maxSize, room: multiple ? limit - files.length : 1 }, labels, limit);
    setRejections(rejected);
    if (rejected.length) onReject?.(rejected);
    if (!accepted.length) return;
    setFiles(multiple ? [...files, ...accepted] : accepted);
    AccessibilityInfo.announceForAccessibility(labels.added(accepted.length));
  });
  const open = useEvent(async () => {
    // A second call while the picker is open throws on both platforms.
    if (disabled || busy.current) return;
    busy.current = true;
    setPicking(true);
    try {
      const picked = await pick({ types: mimeTypes(accept), multiple });
      if (picked) add(picked);
    } catch (error) {
      if (onPickError) onPickError(error);
      else if (process.env.NODE_ENV !== "production") console.warn("Virtari FileUpload: the file picker failed.", error);
    } finally {
      busy.current = false;
      setPicking(false);
    }
  });
  const removeFile = useEvent((file: UploadFile) => {
    setFiles((now) => now.filter((known) => known.uri !== file.uri));
    AccessibilityInfo.announceForAccessibility(labels.removed(file.name));
  });
  const clearFiles = useEvent(() => setFiles([]));
  const clearRejections = useEvent(() => setRejections([]));
  return useMemo(
    () => ({ files, rejections, disabled, multiple, maxFiles, maxSize, accept, labels, open, picking, removeFile, clearFiles, clearRejections }),
    [files, rejections, disabled, multiple, maxFiles, maxSize, accept, labels, open, picking, removeFile, clearFiles, clearRejections],
  );
}

/** Holds the files and their limits. It picks files. Sending them is up to the app. */
export function FileUploadRoot(props: FileUploadRootProps) {
  const theme = useTheme();
  const value = useFileUpload(props);
  const {
    accept: _1, maxSize: _2, minSize: _3, maxFiles: _4, multiple: _5, disabled: _6, readOnly: _7, files: _8, defaultFiles: _9,
    onFilesChange: _10, onReject: _11, pick: _12, onPickError: _13, labels: _14, style, ref, ...rest
  } = props;
  return (
    <FileUploadContext.Provider value={value}>
      <View {...rest} ref={ref} style={[{ gap: theme.space[3] }, style]} />
    </FileUploadContext.Provider>
  );
}

export interface FileUploadTriggerProps extends ButtonProps {
  /** Puts the behaviour on your own button. */
  asChild?: boolean;
}

/** Opens the system file picker. */
export function FileUploadTrigger({ asChild = false, onPress, disabled, children, ...props }: FileUploadTriggerProps) {
  const { open, disabled: locked, multiple, labels } = useFileUploadContext();
  const shared = { ...props, disabled: disabled ?? locked, onPress: composeHandlers(onPress, () => { open(); }) };
  if (asChild) return <Slot {...shared}>{children}</Slot>;
  return (
    <Button variant="outline" leftSection={<Icon icon={IconUpload} />} {...shared}>
      {children ?? (multiple ? labels.chooseMany : labels.choose)}
    </Button>
  );
}

export interface FileUploadListProps extends Omit<ViewProps, "ref"> {
  /** Most columns. Fewer are used while a row would be narrower than `minColumnWidth`. Default 3; 1 keeps one column at any width. */
  columns?: number;
  /** Narrowest a row may get before the list takes fewer columns, in points. Default 320. */
  minColumnWidth?: number;
  ref?: Ref<ViewRef>;
}

/** The chosen files. Without children it lists all of them, ready to use. Wide, it lays them out in columns by its own width. */
export function FileUploadList({ children, columns = 3, minColumnWidth, style, onLayout, ...props }: FileUploadListProps) {
  const theme = useTheme();
  const { files } = useFileUploadContext();
  const [width, setWidth] = useState(0);
  const gap = theme.space[2];
  const count = Math.max(1, Math.min(Math.floor(columns), Math.floor((width + gap) / ((minColumnWidth ?? theme.layout.surfaceWidthXs) + gap))));
  const rows = children ?? files.map((file) => <FileUploadItem key={file.uri} file={file} />);
  if (children === undefined && !files.length) return null;
  // Each row carries the gap below and beside it, so the space closes together with a row that leaves.
  return (
    <FileUploadColumnsContext.Provider value={count}>
      <View
        role="list"
        {...props}
        onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width))}
        style={[{ marginBottom: -gap }, count > 1 ? { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", marginEnd: -gap } : null, style]}
      >
        {rows}
      </View>
    </FileUploadColumnsContext.Provider>
  );
}

export interface FileUploadErrorsProps extends Omit<ViewProps, "ref" | "children"> {
  ref?: Ref<ViewRef>;
}

/** Why files were left out, one line each, until the next pick or until it is dismissed. */
export function FileUploadErrors({ style, ...props }: FileUploadErrorsProps) {
  const theme = useTheme();
  const { rejections, clearRejections, labels } = useFileUploadContext();
  const radius = useCorner(theme.radius.alert);
  // The region stays mounted, because one that appears together with its text is not always announced.
  return (
    <View {...props} aria-live="polite" style={rejections.length ? [
      { flexDirection: "row", gap: theme.space[2], alignItems: "flex-start", backgroundColor: theme.color.dangerBg, borderRadius: radius, paddingVertical: theme.space[2], paddingHorizontal: theme.space[3] },
      style,
    ] : { display: "none" }}>
      {rejections.length ? (
        <>
          <Icon icon={IconAlertCircle} color="danger" size={FILE.icon} style={{ marginTop: theme.space[0.5] }} />
          <View style={{ flex: 1, gap: theme.space[1], paddingVertical: theme.space[0.5] }}>
            {rejections.map(({ file, reason, message }) => (
              <BaseText key={`${file.uri}-${reason}`} style={[theme.type("sm"), { color: theme.color.dangerText }]}>{message}</BaseText>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={labels.dismiss}
            scale="icon"
            radius={theme.radius.fileUploadRemove}
            onPress={clearRejections}
            style={{ padding: theme.space[1] }}
          >
            <Icon icon={IconX} color="danger" size="sm" />
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

export interface FileUploadInputProps extends Omit<FileUploadRootProps, "children" | "accessibilityLabel">, Pick<FieldControlProps, "accessibilityLabel" | "invalid"> {}

/** One form row, like a file input: a Browse button and what was chosen. Stands alone, without a root. */
export function FileUploadInput(props: FileUploadInputProps) {
  const upload = useFileUpload(props);
  const { disabled, invalid, accessibilityProps } = useFieldControl(props);
  const glass = useFieldGlass(disabled);
  const theme = useGlassTheme(glass);
  const { files, labels, open } = upload;
  const status = files.length === 0 ? labels.empty : files.length === 1 ? files[0]!.name : labels.selected(files.length);
  const radius = theme.radius.input;
  return (
    <FileUploadContext.Provider value={upload}>
      <View ref={props.ref} style={[{ gap: theme.space[2] }, props.style]}>
        <Pressable
          testID={props.testID}
          accessibilityRole="button"
          {...accessibilityProps}
          accessibilityLabel={accessibilityProps.accessibilityLabel ?? (props.multiple ? labels.chooseMany : labels.choose)}
          aria-valuetext={status}
          disabled={upload.disabled}
          onPress={open}
          scale="wide"
          radius={radius}
          under={glass ? <ControlGlass radius={Math.min(radius, theme.size.md / 2)} /> : null}
          style={({ pressed, hovered }) => [
            { minHeight: theme.size.md, flexDirection: "row", alignItems: "stretch", overflow: "hidden" },
            fieldFrameStyle(theme, { disabled, hovered: pressed || hovered, status: invalid || upload.rejections.length ? "error" : undefined, radius, glass }),
          ]}
        >
          {({ pressed, hovered }) => (
            <>
              <View style={{ justifyContent: "center", paddingHorizontal: theme.space[3], backgroundColor: glass ? (pressed || hovered ? theme.palette.neutral.a5 : theme.palette.neutral.a4) : pressed || hovered ? theme.palette.neutral[5] : theme.palette.neutral[4] }}>
                <BaseText style={[theme.type("sm", "medium"), { color: disabled ? theme.color.textDisabled : theme.color.text }]}>{labels.browse}</BaseText>
              </View>
              <View style={{ flex: 1, justifyContent: "center", paddingHorizontal: theme.space[3], paddingVertical: theme.space[1] }}>
                <BaseText numberOfLines={1} ellipsizeMode="middle" style={[theme.type("sm"), { color: disabled ? theme.color.textDisabled : files.length ? theme.color.text : theme.color.textPlaceholder }]}>{status}</BaseText>
              </View>
            </>
          )}
        </Pressable>
        <FileUploadErrors />
      </View>
    </FileUploadContext.Provider>
  );
}

