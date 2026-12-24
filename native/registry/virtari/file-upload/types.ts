/** A picked file. `name`, `size` and `type` are those of a web `File`; `uri` is what a native upload reads. */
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

/** MIME types to extensions, as on the web: `{ "image/*": [], "application/pdf": [".pdf"] }`. Or just the MIME types. */
export type FileAccept = Readonly<Record<string, readonly string[]>> | readonly string[] | string;

export type FileRejectionReason = "file-too-large" | "file-too-small" | "file-invalid-type" | "too-many-files";
export interface FileRejection {
  file: UploadFile;
  reason: FileRejectionReason;
  /** A sentence for the person who picked it. */
  message: string;
}

export type FileStatus = "idle" | "uploading" | "success" | "error";
