/* The shared documents at the repository root, read by the tests of every editor. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(__dirname, "../../../../editor-documents");

export interface SharedDocument { name: string; text: string }
/** Files of a folder whose name matches, with their text. */
export function documents(folder: string, match: RegExp): SharedDocument[] {
  return readdirSync(path.join(ROOT, folder)).filter((name) => match.test(name)).sort().map((name) => ({ name: `${folder}/${name}`, text: readFileSync(path.join(ROOT, folder, name), "utf8") }));
}
export const read = (name: string): string => readFileSync(path.join(ROOT, name), "utf8");
export const json = <T = unknown>(name: string): T => JSON.parse(read(name)) as T;

/** A value without ids and without what it carries from another format: what a reader of the document sees. */
export const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value, (key, item: unknown) => (key === "id" || key === "source" ? undefined : item))) as T;
