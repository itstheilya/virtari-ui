# @virtari-packages/native-file-upload API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `FileUploadErrors` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadInput` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItem` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadList` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadPreview` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadRoot` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadTrigger` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadErrorsProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadInputProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadListProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadRootProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadTriggerProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItemProgressProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItemProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItemRemoveProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItemRetryProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadPreviewProps` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileAccept` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileRejection` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileRejectionReason` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileStatus` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `UploadFile` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadLabels` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `formatBytes` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadContext` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItemContext` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `useFileUploadContext` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `useFileUploadItemContext` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadContextValue` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUploadItemContextValue` (type) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.
- `FileUpload` (export) from `@virtari-packages/native-file-upload`; source: `native/packages/native-file-upload/src/index.ts`.

## Source type declarations

Source: `native/packages/native-file-upload/src/context.ts`

```tsx
export interface FileUploadContextValue {
  files: readonly UploadFile[];
  rejections: readonly FileRejection[];
  disabled: boolean;
  multiple: boolean;
  maxFiles: number | undefined;
  maxSize: number | undefined;
  accept: FileAccept | undefined;
  labels: FileUploadLabels;
  /** Opens the system picker. */
  open: () => void;
  /** The picker is open. */
  picking: boolean;
  removeFile: (file: UploadFile) => void;
  clearFiles: () => void;
  clearRejections: () => void;
}
```

Source: `native/packages/native-file-upload/src/context.ts`

```tsx
export function useFileUploadContext(): FileUploadContextValue;
```

Source: `native/packages/native-file-upload/src/context.ts`

```tsx
export interface FileUploadItemContextValue {
  file: UploadFile;
  progress?: number;
  status: FileStatus;
  error?: string;
  onRetry?: (file: UploadFile) => void;
  remove: () => void;
}
```

Source: `native/packages/native-file-upload/src/context.ts`

```tsx
export function useFileUploadItemContext(): FileUploadItemContextValue;
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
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
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export function FileUploadRoot(props: FileUploadRootProps);
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export interface FileUploadTriggerProps extends ButtonProps {
  /** Puts the behaviour on your own button. */
  asChild?: boolean;
}
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export function FileUploadTrigger({ asChild = false, onPress, disabled, children, ...props }: FileUploadTriggerProps);
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export interface FileUploadListProps extends Omit<ViewProps, "ref"> {
  /** Most columns. Fewer are used while a row would be narrower than `minColumnWidth`. Default 3; 1 keeps one column at any width. */
  columns?: number;
  /** Narrowest a row may get before the list takes fewer columns, in points. Default 320. */
  minColumnWidth?: number;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export function FileUploadList({ children, columns = 3, minColumnWidth, style, onLayout, ...props }: FileUploadListProps);
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export interface FileUploadErrorsProps extends Omit<ViewProps, "ref" | "children"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export function FileUploadErrors({ style, ...props }: FileUploadErrorsProps);
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export interface FileUploadInputProps extends Omit<FileUploadRootProps, "children" | "accessibilityLabel">, Pick<FieldControlProps, "accessibilityLabel" | "invalid"> {}
```

Source: `native/packages/native-file-upload/src/FileUpload.tsx`

```tsx
export function FileUploadInput(props: FileUploadInputProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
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
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemRoot({ file, progress, status: ownStatus, error, onRetry, onRemove, children, style, onLayout, ref, ...props }: FileUploadItemProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemName({ style, ...props }: PartTextProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemSize({ style, ...props }: PartTextProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemStatus({ style, ...props }: Omit<ViewProps, "ref" | "children">);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export interface FileUploadItemActionProps extends Omit<PressableProps, "children" | "asChild"> { children?: ReactNode }
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export type FileUploadItemRemoveProps = FileUploadItemActionProps;
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemRemove({ onPress, children, ...props }: FileUploadItemRemoveProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export type FileUploadItemRetryProps = FileUploadItemActionProps;
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemRetry({ onPress, children, ...props }: FileUploadItemRetryProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export interface FileUploadItemProgressProps {
  /** Overrides the item's `progress`. */
  value?: number;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadItemProgress({ value, style }: FileUploadItemProgressProps);
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export interface FileUploadPreviewProps {
  file: UploadFile;
  /** Draws files that are not images. The default is an icon for the kind of file. */
  render?: (file: UploadFile) => ReactNode;
  /** Says what the picture shows. The file name is next to it, so by default it is hidden from screen readers. */
  alt?: string;
  style?: StyleProp<ViewStyle & ImageStyle>;
}
```

Source: `native/packages/native-file-upload/src/FileUploadItem.tsx`

```tsx
export function FileUploadPreview({ file, render, alt, style }: FileUploadPreviewProps);
```

Source: `native/packages/native-file-upload/src/format.ts`

```tsx
export function formatBytes(bytes: number, decimals = 1): string;
```

Source: `native/packages/native-file-upload/src/labels.ts`

```tsx
export type FileUploadLabels = typeof defaultLabels;
```

Source: `native/packages/native-file-upload/src/types.ts`

```tsx
export interface UploadFile {
  uri: string;
  name: string;
  /** MIME type, or an empty string when the system does not know it. */
  type: string;
  /** Bytes. Some providers do not say. */
  size?: number;
  lastModified?: number;
  /** The browser's own file, only on web. */
  file?: File;
}
```

Source: `native/packages/native-file-upload/src/types.ts`

```tsx
export type FileAccept = Readonly<Record<string, readonly string[]>> | readonly string[] | string;
```

Source: `native/packages/native-file-upload/src/types.ts`

```tsx
export type FileRejectionReason = "file-too-large" | "file-too-small" | "file-invalid-type" | "too-many-files";
```

Source: `native/packages/native-file-upload/src/types.ts`

```tsx
export interface FileRejection {
  file: UploadFile;
  reason: FileRejectionReason;
  /** A sentence for the person who picked it. */
  message: string;
}
```

Source: `native/packages/native-file-upload/src/types.ts`

```tsx
export type FileStatus = "idle" | "uploading" | "success" | "error";
```

Source: `native/packages/native-file-upload/src/validate.ts`

```tsx
export function mimeTypes(accept?: FileAccept): string[];
```

Source: `native/packages/native-file-upload/src/validate.ts`

```tsx
export function accepts(accept: FileAccept | undefined, file: UploadFile): boolean;
```

Source: `native/packages/native-file-upload/src/validate.ts`

```tsx
export interface Limits {
  accept?: FileAccept;
  minSize?: number;
  maxSize?: number;
  /** How many more files fit. */
  room: number;
}
```

Source: `native/packages/native-file-upload/src/validate.ts`

```tsx
export function sortFiles(files: readonly UploadFile[], { accept, minSize, maxSize, room }: Limits, labels: FileUploadLabels, maxFiles: number);
```

## Source files

- `native/packages/native-file-upload/src/context.ts`
- `native/packages/native-file-upload/src/FileUpload.tokens.ts`
- `native/packages/native-file-upload/src/FileUpload.tsx`
- `native/packages/native-file-upload/src/FileUploadItem.tsx`
- `native/packages/native-file-upload/src/format.ts`
- `native/packages/native-file-upload/src/index.ts`
- `native/packages/native-file-upload/src/labels.ts`
- `native/packages/native-file-upload/src/types.ts`
- `native/packages/native-file-upload/src/validate.ts`
- `native/packages/native-file-upload/package.json`
