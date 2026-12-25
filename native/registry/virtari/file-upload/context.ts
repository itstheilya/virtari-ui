import { createContext, useContext } from "react";
import type { FileUploadLabels } from "./labels";
import type { FileAccept, FileRejection, FileStatus, UploadFile } from "./types";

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
export const FileUploadContext = createContext<FileUploadContextValue | null>(null);

export function useFileUploadContext(): FileUploadContextValue {
  const context = useContext(FileUploadContext);
  if (!context) throw new Error("FileUpload parts must be rendered inside <FileUpload.Root>.");
  return context;
}

/** How many columns the list around an item has. */
export const FileUploadColumnsContext = createContext(1);

export interface FileUploadItemContextValue {
  file: UploadFile;
  progress?: number;
  status: FileStatus;
  error?: string;
  onRetry?: (file: UploadFile) => void;
  remove: () => void;
}
export const FileUploadItemContext = createContext<FileUploadItemContextValue | null>(null);

export function useFileUploadItemContext(): FileUploadItemContextValue {
  const context = useContext(FileUploadItemContext);
  if (!context) throw new Error("FileUpload item parts must be rendered inside <FileUpload.Item>.");
  return context;
}
