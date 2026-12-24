import { FileUploadErrors, FileUploadInput, FileUploadList, FileUploadRoot, FileUploadTrigger } from "./FileUpload";
import { FileUploadItem, FileUploadPreview } from "./FileUploadItem";

export { FileUploadErrors, FileUploadInput, FileUploadItem, FileUploadList, FileUploadPreview, FileUploadRoot, FileUploadTrigger };
export type { FileUploadErrorsProps, FileUploadInputProps, FileUploadListProps, FileUploadRootProps, FileUploadTriggerProps } from "./FileUpload";
export type {
  FileUploadItemProgressProps, FileUploadItemProps, FileUploadItemRemoveProps, FileUploadItemRetryProps, FileUploadPreviewProps,
} from "./FileUploadItem";
export type { FileAccept, FileRejection, FileRejectionReason, FileStatus, UploadFile } from "./types";
export type { FileUploadLabels } from "./labels";
export { formatBytes } from "./format";
export {
  FileUploadContext, FileUploadItemContext, useFileUploadContext, useFileUploadItemContext,
  type FileUploadContextValue, type FileUploadItemContextValue,
} from "./context";

export const FileUpload = {
  Root: FileUploadRoot,
  Trigger: FileUploadTrigger,
  List: FileUploadList,
  Item: FileUploadItem,
  Preview: FileUploadPreview,
  Errors: FileUploadErrors,
  Input: FileUploadInput,
} as const;
