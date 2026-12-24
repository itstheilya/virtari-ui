import type { FileUploadLabels } from "./labels";
import type { FileAccept, FileRejection, FileRejectionReason, UploadFile } from "./types";

const entries = (accept: FileAccept): [string, readonly string[]][] =>
  typeof accept === "string" ? accept.split(",").map((type) => [type.trim(), []])
    : Array.isArray(accept) ? (accept as readonly string[]).map((type) => [type, []])
      : Object.entries(accept as Record<string, readonly string[]>);

/** What the system picker filters by. It only knows MIME types. */
export function mimeTypes(accept?: FileAccept): string[] {
  const types = accept ? entries(accept).map(([type]) => type).filter((type) => type.includes("/")) : [];
  return types.length ? types : ["*/*"];
}

/** Checked again after picking, because a system picker may ignore the filter. */
export function accepts(accept: FileAccept | undefined, file: UploadFile): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase(), type = file.type.toLowerCase();
  return entries(accept).some(([wanted, extensions]) => {
    const pattern = wanted.toLowerCase();
    if (pattern === "*/*" || pattern === "") return true;
    if (pattern.startsWith(".")) return name.endsWith(pattern);
    if (extensions.some((extension) => name.endsWith(extension.toLowerCase()))) return true;
    return pattern.endsWith("/*") ? type.startsWith(pattern.slice(0, -1)) : type === pattern;
  });
}

export interface Limits {
  accept?: FileAccept;
  minSize?: number;
  maxSize?: number;
  /** How many more files fit. */
  room: number;
}

/** Keeps what fits and gives every other file one reason. */
export function sortFiles(files: readonly UploadFile[], { accept, minSize, maxSize, room }: Limits, labels: FileUploadLabels, maxFiles: number) {
  const accepted: UploadFile[] = [], rejected: FileRejection[] = [];
  const refuse = (file: UploadFile, reason: FileRejectionReason, message: string) => rejected.push({ file, reason, message });
  for (const file of files) {
    if (!accepts(accept, file)) refuse(file, "file-invalid-type", labels.invalidType(file.name));
    else if (maxSize !== undefined && (file.size ?? 0) > maxSize) refuse(file, "file-too-large", labels.tooLarge(file.name, maxSize));
    else if (minSize !== undefined && file.size !== undefined && file.size < minSize) refuse(file, "file-too-small", labels.tooSmall(file.name, minSize));
    else if (accepted.length >= room) refuse(file, "too-many-files", labels.tooMany(file.name, maxFiles));
    else accepted.push(file);
  }
  return { accepted, rejected };
}
