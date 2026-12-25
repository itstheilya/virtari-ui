/*
 * Everything this package runs from native-editor, in one place. The index of
 * native-editor also exports the Editor component, so a bundler that does not
 * drop unused exports loads the editor's UI with this file. When native-editor
 * gets an entry without UI, only this file changes.
 */
export {
  createBlockId, fromHTML, fromMarkdown, isSafeLinkUrl, normalizeMarks, readColor, safeImageSource, toHTML, toMarkdown, toPlainText, COLOR_KEYS, MAX_INDENT,
} from "@virtari-packages/native-editor";
