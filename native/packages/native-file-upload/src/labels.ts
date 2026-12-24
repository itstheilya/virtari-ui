import { formatBytes } from "./format";

/** Every word the parts show or speak. Pass translations through the `labels` prop of the root. */
export const defaultLabels = {
  choose: "Choose file",
  chooseMany: "Choose files",
  browse: "Browse",
  empty: "No file chosen",
  selected: (count: number) => `${count} files selected`,
  added: (count: number) => (count === 1 ? "1 file added" : `${count} files added`),
  removed: (name: string) => `${name} removed`,
  remove: (name: string) => `Remove ${name}`,
  retry: (name: string) => `Retry ${name}`,
  progress: (name: string) => `Uploading ${name}`,
  uploading: "Uploading",
  done: "Uploaded",
  failed: "Upload failed",
  dismiss: "Dismiss",
  invalidType: (name: string) => `${name} is not a type that can be uploaded here.`,
  tooLarge: (name: string, limit: number) => `${name} is larger than ${formatBytes(limit)}.`,
  tooSmall: (name: string, limit: number) => `${name} is smaller than ${formatBytes(limit)}.`,
  tooMany: (name: string, limit: number) => `${name} was left out. The limit is ${limit === 1 ? "1 file" : `${limit} files`}.`,
};
export type FileUploadLabels = typeof defaultLabels;
