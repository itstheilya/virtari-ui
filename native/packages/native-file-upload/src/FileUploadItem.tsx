import { useContext, useEffect, useState, type ReactNode, type Ref } from "react";
import { Image, View, type ImageStyle, type LayoutChangeEvent, type StyleProp, type TextProps, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import IconCircleCheck from "@tabler/icons-react-native/IconCircleCheck";
import IconFile from "@tabler/icons-react-native/IconFile";
import IconFileText from "@tabler/icons-react-native/IconFileText";
import IconPhoto from "@tabler/icons-react-native/IconPhoto";
import IconRefresh from "@tabler/icons-react-native/IconRefresh";
import IconVideo from "@tabler/icons-react-native/IconVideo";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ContentStyleContext, Surface, controlText, useReducedMotion, useTheme, useCorner } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { composeHandlers, fadeTo, springTo, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { FileUploadColumnsContext, FileUploadItemContext, useFileUploadContext, useFileUploadItemContext } from "./context";
import { FILE, LEAVE } from "./FileUpload.tokens";
import { formatBytes } from "./format";
import type { FileStatus, UploadFile } from "./types";

export interface FileUploadItemProps extends Omit<ViewProps, "ref" | "role"> {
  file: UploadFile;
  /** 0 to 100, measured by your upload. */
  progress?: number;
  /** Defaults to `error` with an error, `uploading` with progress under 100, and `idle`. */
  status?: FileStatus;
  /** What went wrong, for the person waiting. */
  error?: string;
  /** Shows a retry button after an error. */
  onRetry?: (file: UploadFile) => void;
  /** Runs before the file leaves the list. Cancel its upload here. */
  onRemove?: (file: UploadFile) => void;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** One file. Without children it draws the whole row: thumbnail, name, state, progress, retry and remove. */
export function FileUploadItemRoot({ file, progress, status: ownStatus, error, onRetry, onRemove, children, style, onLayout, ref, ...props }: FileUploadItemProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { removeFile } = useFileUploadContext();
  const status: FileStatus = ownStatus ?? (error ? "error" : progress !== undefined && progress < 100 ? "uploading" : "idle");
  const [leaving, setLeaving] = useState(false);
  const height = useSharedValue(0);
  const open = useSharedValue(1);
  const shown = useSharedValue(0);
  const gap = theme.space[2];
  const columns = useContext(FileUploadColumnsContext);

  useEffect(() => { shown.value = fadeTo(1, "normal", "swift", reduced); }, [shown, reduced]);
  const gone = useEvent(() => {
    removeFile(file);
    // Only seen when the app decides to keep the file.
    setLeaving(false);
    open.value = shown.value = 1;
  });
  const remove = () => {
    if (leaving) return;
    onRemove?.(file);
    if (reduced) { gone(); return; }
    setLeaving(true);
    shown.value = fadeTo(0, LEAVE / 2);
    open.value = fadeTo(0, LEAVE, "fluid", false, () => { "worklet"; scheduleOnRN(gone); });
  };
  const radius = useCorner(theme.radius.card);
  const closing = useAnimatedStyle(() => ({
    opacity: shown.value,
    ...(open.value < 1 ? { height: (height.value + gap) * open.value } : null),
  }));

  return (
    <FileUploadItemContext.Provider value={{ file, progress, status, error, onRetry, remove }}>
      <Animated.View role="listitem" pointerEvents={leaving ? "none" : "auto"} style={[leaving ? { overflow: "hidden" } : null, columns > 1 ? { width: `${100 / columns}%`, paddingEnd: gap } : null, closing]}>
        <Surface
          {...props}
          ref={ref}
          radius={radius}
          onLayout={composeHandlers(onLayout, (event: LayoutChangeEvent) => { if (!leaving) height.value = event.nativeEvent.layout.height; })}
          style={[{ marginBottom: gap, padding: theme.space[2], gap: theme.space[2] }, style]}
        >
          {children ?? <Row />}
        </Surface>
      </Animated.View>
    </FileUploadItemContext.Provider>
  );
}

function Row() {
  const theme = useTheme();
  const { file, status, onRetry } = useFileUploadItemContext();
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[3] }}>
        <FileUploadPreview file={file} />
        <View style={{ flex: 1, gap: theme.space[0.5] }}>
          <FileUploadItemName />
          <FileUploadItemStatus />
        </View>
        <View style={{ flexDirection: "row" }}>
          {status === "error" && onRetry ? <FileUploadItemRetry /> : null}
          <FileUploadItemRemove />
        </View>
      </View>
      {status === "uploading" ? <FileUploadItemProgress /> : null}
    </>
  );
}

interface PartTextProps extends Omit<TextProps, "ref" | "children"> { style?: StyleProp<TextStyle> }

export function FileUploadItemName({ style, ...props }: PartTextProps) {
  const theme = useTheme();
  const { file } = useFileUploadItemContext();
  // The middle goes first, so the extension stays readable.
  return <BaseText numberOfLines={1} ellipsizeMode="middle" {...props} style={[theme.type("sm", "medium"), { color: theme.color.text }, style]}>{file.name}</BaseText>;
}

export function FileUploadItemSize({ style, ...props }: PartTextProps) {
  const theme = useTheme();
  const { file } = useFileUploadItemContext();
  if (file.size === undefined) return null;
  return <BaseText {...props} style={[theme.type("xs"), { color: theme.color.textMuted }, style]}>{formatBytes(file.size)}</BaseText>;
}

/** Size while idle, then percent, done or the error, always with an icon or words and never color alone. */
export function FileUploadItemStatus({ style, ...props }: Omit<ViewProps, "ref" | "children">) {
  const theme = useTheme();
  const { file, status, progress, error } = useFileUploadItemContext();
  const { labels } = useFileUploadContext();
  if (status === "idle") return <FileUploadItemSize />;
  const color = status === "error" ? theme.color.dangerText : status === "success" ? theme.color.successText : theme.color.textMuted;
  const words = status === "error" ? error ?? labels.failed
    : status === "success" ? [labels.done, file.size === undefined ? null : formatBytes(file.size)].filter(Boolean).join(" · ")
      : `${labels.uploading}${progress === undefined ? "" : ` ${Math.round(progress)}%`}`;
  return (
    // Percent ticks would be read out one after another, so only the end is announced.
    <View {...props} aria-live={status === "uploading" ? "off" : "polite"} style={[{ flexDirection: "row", alignItems: "center", gap: theme.space[1] }, style]}>
      {status === "uploading" ? null : <Icon icon={status === "error" ? IconAlertCircle : IconCircleCheck} size={14} color={status === "error" ? "danger" : "success"} />}
      <BaseText style={[theme.type("xs"), { color, flexShrink: 1, fontVariant: ["tabular-nums"] }]}>{words}</BaseText>
    </View>
  );
}

export interface FileUploadItemActionProps extends Omit<PressableProps, "children" | "asChild"> { children?: ReactNode }

function Action({ children, disabled, style, ...props }: FileUploadItemActionProps) {
  const theme = useTheme();
  const { disabled: locked } = useFileUploadContext();
  const off = disabled ?? locked;
  return (
    <ContentStyleContext.Provider value={{ color: theme.color.iconMuted, iconSize: FILE.icon }}>
      <Pressable
        accessibilityRole="button"
        scale="icon"
        radius={theme.radius.fileUploadRemove}
        disabled={off}
        {...props}
        style={(state) => [
          { minWidth: theme.size.xs, minHeight: theme.size.xs, alignItems: "center", justifyContent: "center" },
          state.pressed || state.hovered ? { backgroundColor: theme.color.active } : null,
          off ? { opacity: theme.opacity.disabled } : null,
          typeof style === "function" ? style(state) : style,
        ]}
      >
        {controlText(children)}
      </Pressable>
    </ContentStyleContext.Provider>
  );
}

export type FileUploadItemRemoveProps = FileUploadItemActionProps;
export function FileUploadItemRemove({ onPress, children, ...props }: FileUploadItemRemoveProps) {
  const { file, remove } = useFileUploadItemContext();
  const { labels } = useFileUploadContext();
  return <Action accessibilityLabel={labels.remove(file.name)} {...props} onPress={composeHandlers(onPress, remove)}>{children ?? <Icon icon={IconX} />}</Action>;
}

export type FileUploadItemRetryProps = FileUploadItemActionProps;
export function FileUploadItemRetry({ onPress, children, ...props }: FileUploadItemRetryProps) {
  const { file, onRetry } = useFileUploadItemContext();
  const { labels } = useFileUploadContext();
  return <Action accessibilityLabel={labels.retry(file.name)} {...props} onPress={composeHandlers(onPress, () => onRetry?.(file))}>{children ?? <Icon icon={IconRefresh} />}</Action>;
}

export interface FileUploadItemProgressProps {
  /** Overrides the item's `progress`. */
  value?: number;
  style?: StyleProp<ViewStyle>;
}

export function FileUploadItemProgress({ value, style }: FileUploadItemProgressProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { file, progress } = useFileUploadItemContext();
  const { labels } = useFileUploadContext();
  const percent = Math.min(100, Math.max(0, value ?? progress ?? 0));
  const known = value !== undefined || progress !== undefined;
  const at = useSharedValue(percent);
  useEffect(() => { at.value = springTo(percent, "quick", reduced); }, [at, percent, reduced]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.min(100, Math.max(0, at.value))}%` }));
  if (!known) return null;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={labels.progress(file.name)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      style={[{ height: FILE.bar, borderRadius: FILE.bar / 2, backgroundColor: theme.color.primaryBgHover, overflow: "hidden" }, style]}
    >
      <Animated.View style={[{ height: "100%", borderRadius: FILE.bar / 2, backgroundColor: theme.color.primarySolid }, fill]} />
    </View>
  );
}

export interface FileUploadPreviewProps {
  file: UploadFile;
  /** Draws files that are not images. The default is an icon for the kind of file. */
  render?: (file: UploadFile) => ReactNode;
  /** Says what the picture shows. The file name is next to it, so by default it is hidden from screen readers. */
  alt?: string;
  style?: StyleProp<ViewStyle & ImageStyle>;
}

/** Thumbnail of an image, or an icon tile for anything else and for images the phone cannot decode. */
export function FileUploadPreview({ file, render, alt, style }: FileUploadPreviewProps) {
  const theme = useTheme();
  const [broken, setBroken] = useState<string | null>(null);
  const image = file.type.startsWith("image/");
  if (!image && render) return <>{render(file)}</>;
  const glyph = image ? IconPhoto : file.type.startsWith("video/") ? IconVideo : /^text\/|pdf|document|msword/.test(file.type) ? IconFileText : IconFile;
  const box = { width: FILE.preview, height: FILE.preview, borderRadius: theme.radius.fileUploadPreview, backgroundColor: theme.color.bgMuted };
  return image && broken !== file.uri ? (
    <Image source={{ uri: file.uri }} resizeMode="cover" accessible={!!alt} aria-label={alt} aria-hidden={!alt} onError={() => setBroken(file.uri)} style={[box, style]} />
  ) : (
    <View aria-hidden={!alt} accessible={!!alt} aria-label={alt} style={[box, { alignItems: "center", justifyContent: "center" }, style]}>
      <Icon icon={glyph} color="muted" />
    </View>
  );
}

export const FileUploadItem = Object.assign(FileUploadItemRoot, {
  Name: FileUploadItemName,
  Size: FileUploadItemSize,
  Status: FileUploadItemStatus,
  Progress: FileUploadItemProgress,
  Retry: FileUploadItemRetry,
  Remove: FileUploadItemRemove,
});
