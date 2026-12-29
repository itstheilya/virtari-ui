import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ButtonHTMLAttributes,
  ChangeEvent,
  HTMLAttributes,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  LiHTMLAttributes,
  ReactNode,
  RefObject,
} from "react";
import { Slot } from "../../lib/primitives/slot";
import {
  useDropzone,
  type DropzoneOptions,
  type DropzoneRootProps,
  type FileRejection as DzFileRejection,
} from "react-dropzone";
import { bindListMotion } from "../../lib/utils/listMotion";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useFormReset } from "../../lib/utils/useFormReset";
import { IconCheck, IconX } from "../icons";
import { Progress } from "../progress";

import {
  FileUploadContext,
  FileUploadItemContext,
  useFileUploadContext,
  useFileUploadItemContext,
} from "./context";
import { formatBytes } from "./format";
import type { FileRejection, FileRejectionReason } from "./types";

/* ────────────────────────────────────────────────────────────
 * Root — manages state, spreads dropzone, provides context
 * ──────────────────────────────────────────────────────────── */

export interface FileUploadRootProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onDrop"> {
  accept?: DropzoneOptions["accept"];
  maxSize?: number;
  minSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  files?: File[];
  defaultFiles?: File[];
  onFilesChange?: (files: File[]) => void;
  onReject?: (rejections: FileRejection[]) => void;
}

function mapRejection(r: DzFileRejection): FileRejection {
  const first = r.errors[0];
  const code = (first?.code ?? "file-invalid-type") as FileRejectionReason;
  return { file: r.file, reason: code, message: first?.message };
}

export const FileUploadRoot = forwardRef<HTMLDivElement, FileUploadRootProps>(
  function FileUploadRoot(
    {
      accept,
      maxSize,
      minSize,
      maxFiles,
      multiple = false,
      disabled = false,
      files: controlledFiles,
      defaultFiles,
      onFilesChange,
      onReject,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const isControlled = controlledFiles !== undefined;
    const [internalFiles, setInternalFiles] = useState<File[]>(
      defaultFiles ?? [],
    );
    const files = isControlled ? controlledFiles : internalFiles;
    const [rejections, setRejections] = useState<FileRejection[]>([]);

    const setFiles = useCallback(
      (next: File[]) => {
        if (!isControlled) setInternalFiles(next);
        onFilesChange?.(next);
      },
      [isControlled, onFilesChange],
    );

    const handleDrop = useCallback(
      (accepted: File[], rejected: DzFileRejection[]) => {
        const nextRejections = rejected.map(mapRejection);
        // The dropzone checks one selection; files already held also use capacity.
        const room =
          multiple && maxFiles !== undefined
            ? Math.max(0, maxFiles - files.length)
            : accepted.length;
        for (const file of accepted.slice(room)) {
          nextRejections.push({
            file,
            reason: "too-many-files",
            message: "Too many files",
          });
        }
        setRejections(nextRejections);
        if (nextRejections.length > 0) onReject?.(nextRejections);
        if (accepted.length === 0 || room === 0) return;
        if (multiple) {
          setFiles([...files, ...accepted.slice(0, room)]);
        } else {
          setFiles(accepted.slice(0, 1));
        }
      },
      [files, maxFiles, multiple, onReject, setFiles],
    );

    const dropzone = useDropzone({
      accept,
      maxSize,
      minSize,
      maxFiles: multiple ? maxFiles : 1,
      multiple,
      disabled,
      onDrop: handleDrop,
      noKeyboard: true, // Trigger owns keyboard semantics.
    });

    const removeFile = useCallback(
      (file: File) => {
        setFiles(files.filter((f) => f !== file));
      },
      [files, setFiles],
    );

    const clearFiles = useCallback(() => setFiles([]), [setFiles]);

    const value = useMemo(
      () => ({
        files,
        rejections,
        disabled,
        multiple,
        maxFiles,
        maxSize,
        accept,
        removeFile,
        clearFiles,
        dropzone,
      }),
      [
        files,
        rejections,
        disabled,
        multiple,
        maxFiles,
        maxSize,
        accept,
        removeFile,
        clearFiles,
        dropzone,
      ],
    );

    return (
      <FileUploadContext.Provider value={value}>
        <div
          ref={ref}
          data-disabled={disabled ? "" : undefined}
          className={cn("vds-file-upload", className)}
          {...props}
        >
          {/* Lives on the root so a Trigger works without a Dropzone. */}
          <input
            {...dropzone.getInputProps({ "aria-label": "File upload" })}
          />
          {children}
        </div>
      </FileUploadContext.Provider>
    );
  },
);

/* ────────────────────────────────────────────────────────────
 * Dropzone — drop target. Accepts ReactNode or render-prop children.
 * ──────────────────────────────────────────────────────────── */

export interface DropzoneRenderState {
  isDragActive: boolean;
  isDragAccept: boolean;
  isDragReject: boolean;
}

export interface FileUploadDropzoneProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children?: ReactNode | ((state: DropzoneRenderState) => ReactNode);
}

export const FileUploadDropzone = forwardRef<
  HTMLDivElement,
  FileUploadDropzoneProps
>(function FileUploadDropzone({ className, children, ...props }, ref) {
  const { dropzone, disabled } = useFileUploadContext();
  const { getRootProps, isDragActive, isDragAccept, isDragReject } =
    dropzone;
  // Prop getters compose consumer handlers with the dropzone's own.
  const rootProps = getRootProps<DropzoneRootProps>(props);
  return (
    <div
      {...rootProps}
      ref={(node) => {
        if (typeof rootProps.ref === "function") rootProps.ref(node);
        else if (rootProps.ref) (rootProps.ref as RefObject<HTMLDivElement | null>).current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-drag-active={isDragActive ? "" : undefined}
      data-drag-accept={isDragAccept ? "" : undefined}
      data-drag-reject={isDragReject ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn("vds-file-upload-dropzone", className)}
    >
      {typeof children === "function"
        ? children({ isDragActive, isDragAccept, isDragReject })
        : children}
    </div>
  );
});

/* ────────────────────────────────────────────────────────────
 * Trigger — asChild pattern over <Button>; opens native file dialog
 * ──────────────────────────────────────────────────────────── */

export interface FileUploadTriggerProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export const FileUploadTrigger = forwardRef<
  HTMLButtonElement,
  FileUploadTriggerProps
>(function FileUploadTrigger(
  { asChild = false, onClick, disabled: disabledProp, ...props },
  ref,
) {
  const { dropzone, disabled } = useFileUploadContext();
  const Comp = asChild ? Slot : "button";
  const isDisabled = disabled || disabledProp;
  return (
    <Comp
      ref={ref as never}
      type={asChild ? undefined : "button"}
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || isDisabled) return;
        e.stopPropagation();
        dropzone.open();
      }}
      {...props}
    />
  );
});

/* ────────────────────────────────────────────────────────────
 * List — a semantic <ul> whose rows move as files come and go
 * ──────────────────────────────────────────────────────────── */

export interface FileUploadListProps extends HTMLAttributes<HTMLUListElement> {}

export const FileUploadList = forwardRef<HTMLUListElement, FileUploadListProps>(
  function FileUploadList({ className, ...props }, ref) {
    const listRef = useRef<HTMLUListElement>(null);
    const composedRef = useComposedRefs(ref, listRef);

    useEffect(() => {
      const list = listRef.current;
      if (!list) return;
      return bindListMotion(list, {
        container: list,
        items: () => ([...list.children] as HTMLElement[]).filter((el) => !el.inert),
        ghost: (item, { top, width }) => {
          const copy = item.cloneNode(true) as HTMLElement;
          copy.classList.add("vds-file-upload-item-ghost");
          copy.style.insetBlockStart = `${top}px`;
          copy.style.inlineSize = `${width}px`;
          return copy;
        },
      });
    }, []);

    return (
      <ul
        ref={composedRef}
        className={cn("vds-file-upload-list", className)}
        {...props}
      />
    );
  },
);

/* ────────────────────────────────────────────────────────────
 * Item — per-file row; provides ItemContext so inner parts read from it
 * ──────────────────────────────────────────────────────────── */

export interface FileUploadItemProps extends LiHTMLAttributes<HTMLLIElement> {
  file: File;
  progress?: number;
}

export const FileUploadItemRoot = forwardRef<
  HTMLLIElement,
  FileUploadItemProps
>(function FileUploadItem({ file, progress, className, ...props }, ref) {
  const value = useMemo(() => ({ file, progress }), [file, progress]);
  return (
    <FileUploadItemContext.Provider value={value}>
      <li
        ref={ref}
        className={cn("vds-file-upload-item", className)}
        {...props}
      />
    </FileUploadItemContext.Provider>
  );
});

export function FileUploadItemName({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  const { file } = useFileUploadItemContext();
  return (
    <span
      className={cn("vds-file-upload-item-name vds-bidi", className)}
      title={file.name}
      {...props} dir={props.dir ?? "auto"}
    >
      {file.name}
    </span>
  );
}

export function FileUploadItemSize({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  const { file } = useFileUploadItemContext();
  return (
    <span
      className={cn("vds-file-upload-item-size", className)}
      {...props}
    >
      {formatBytes(file.size)}
    </span>
  );
}

export interface FileUploadItemRemoveProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {}

export const FileUploadItemRemove = forwardRef<
  HTMLButtonElement,
  FileUploadItemRemoveProps
>(function FileUploadItemRemove(
  { className, onClick, children, disabled: disabledProp, ...props },
  ref,
) {
  const { file } = useFileUploadItemContext();
  const { removeFile, disabled } = useFileUploadContext();
  return (
    <button
      ref={ref}
      type="button"
      aria-label={`Remove ${file.name}`}
      disabled={disabled || disabledProp}
      className={cn("vds-file-upload-item-remove", className)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        // The row leaves with this button: hand focus to a neighbouring row, else to the picker.
        const row = e.currentTarget.closest("li");
        const remove = ".vds-file-upload-item-remove:not(:disabled)";
        const next =
          [row?.nextElementSibling, row?.previousElementSibling]
            .map((item) => (item instanceof HTMLElement && !item.inert ? item.querySelector<HTMLElement>(remove) : null))
            .find(Boolean) ??
          e.currentTarget
            .closest(".vds-file-upload")
            ?.querySelector<HTMLElement>("button:not(:disabled):not(.vds-file-upload-item-remove)");
        removeFile(file);
        next?.focus();
      }}
      {...props}
    >
      {children ?? <IconX size={16} aria-hidden="true" />}
    </button>
  );
});

export interface FileUploadItemProgressProps {
  className?: string;
  /** Override; defaults to the `progress` value from FileUploadItem. */
  value?: number;
}

export function FileUploadItemProgress({
  className,
  value,
}: FileUploadItemProgressProps) {
  const { file, progress } = useFileUploadItemContext();
  const effective = value ?? progress;
  if (effective === undefined) return null;
  return (
    <span
      className={cn("vds-file-upload-item-progress", className)}
      data-state={effective >= 100 ? "done" : "uploading"}
    >
      <Progress aria-label={`${file.name} upload progress`} value={effective} />
      <IconCheck
        className="vds-file-upload-item-done"
        size={18}
        aria-hidden="true"
      />
    </span>
  );
}

/* ────────────────────────────────────────────────────────────
 * FileUploadInput — plain styled <input type="file"> wrapper
 * ──────────────────────────────────────────────────────────── */

export interface FileUploadInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Forwarded to the hidden <input>. Use native MIME/extension string: "image/*, .pdf" */
  accept?: string;
  /** Text of the button. Default `"Browse"`. */
  browseLabel?: string;
  /** Text shown while no file is chosen. Default `"No file chosen"`. */
  emptyLabel?: string;
  /** Text shown for several files. Default `"3 files selected"`. */
  filesLabel?: (count: number) => string;
}

const filesSelected = (count: number) => `${count} files selected`;

export const FileUploadInput = forwardRef<HTMLInputElement, FileUploadInputProps>(
  function FileUploadInput(
    { className, accept, multiple, disabled, onChange, browseLabel = "Browse", emptyLabel = "No file chosen", filesLabel = filesSelected, ...props },
    ref,
  ) {
    // Null while nothing is chosen, so a changed `emptyLabel` shows at once.
    const [chosen, setChosen] = useState<string | number | null>(null);
    const label = chosen === null ? emptyLabel : typeof chosen === "number" ? filesLabel(chosen) : chosen;
    const localRef = useRef<HTMLInputElement>(null);
    const mergedRef = useComposedRefs(localRef, ref);
    useFormReset(localRef, () => setChosen(null), props.form);

    function handleChange(e: ChangeEvent<HTMLInputElement>) {
      const fl = e.target.files;
      if (!fl || fl.length === 0) setChosen(null);
      else if (fl.length === 1) setChosen(fl[0]!.name);
      else setChosen(fl.length);
      onChange?.(e);
    }

    return (
      <label
        className={cn("vds-file-upload-input", className)}
        /* Draws the control's corner; the "Browse" button is welded to its
           inner edge and reads --vds-radius-flush. See FileUpload.css. */
        data-radius-host=""
        data-disabled={disabled ? "" : undefined}
      >
        <input
          ref={mergedRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
          className="vds-file-upload-input-native"
          {...props}
        />
        <span className="vds-file-upload-input-btn" aria-hidden="true">
          <span dir={props.dir ?? "auto"} className="vds-bidi">{browseLabel}</span>
        </span>
        <span dir={props.dir ?? "auto"} className="vds-file-upload-input-label vds-bidi">{label}</span>
      </label>
    );
  },
);

/* Namespace export for Item compound. */
export const FileUploadItem = Object.assign(FileUploadItemRoot, {
  Name: FileUploadItemName,
  Size: FileUploadItemSize,
  Remove: FileUploadItemRemove,
  Progress: FileUploadItemProgress,
});

/* ────────────────────────────────────────────────────────────
 * Preview — image thumbnail with object-URL cleanup
 * ──────────────────────────────────────────────────────────── */

export interface FileUploadPreviewProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  file: File;
  /** Custom renderer for non-image files; receives the File. */
  render?: (file: File) => ReactNode;
}

export const FileUploadPreview = forwardRef<
  HTMLImageElement,
  FileUploadPreviewProps
>(function FileUploadPreview(
  { file, render, className, alt, ...props },
  ref,
) {
  const [url, setUrl] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!file.type.startsWith("image/")) {
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(file);
    urlRef.current = next;
    setUrl(next);
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    };
  }, [file]);

  if (!file.type.startsWith("image/")) {
    if (render) return <>{render(file)}</>;
    return null;
  }
  if (!url) return null;
  return (
    <img
      ref={ref}
      src={url}
      alt={alt ?? file.name}
      className={cn("vds-file-upload-preview", className)}
      {...props}
    />
  );
});
