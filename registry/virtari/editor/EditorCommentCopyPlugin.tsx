import { $generateHtmlFromNodes } from "@lexical/html";
import { $isMarkNode } from "@lexical/mark";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $sliceSelectedTextNodeContent } from "@lexical/selection";
import { mergeRegister } from "@lexical/utils";
import {
  $findMatchingParent,
  $getRoot,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  $isTextNode,
  COMMAND_PRIORITY_LOW,
  COPY_COMMAND,
  CUT_COMMAND,
  type LexicalEditor,
  type LexicalNode,
  type RangeSelection,
  type SerializedLexicalNode,
} from "lexical";
import { useEffect } from "react";

type Serialized = SerializedLexicalNode & { children?: Serialized[] };

/**
 * The selected part of a node as stored JSON, the way Lexical copies it, with
 * one difference: a comment mark stays around the text it is on. Lexical drops
 * it from what it puts on the clipboard, so a comment was lost when its text
 * was cut and pasted.
 */
function $appendSelected(
  selection: RangeSelection,
  node: LexicalNode,
  out: Serialized[],
): boolean {
  let included = node.isSelected(selection);
  const target = $isTextNode(node)
    ? $sliceSelectedTextNodeContent(selection, node, "clone")
    : node;
  const serialized = target.exportJSON() as Serialized;
  const mark = $isMarkNode(node);

  // A selection that ends at the edge of a text node leaves an empty piece of it.
  if ($isTextNode(target) && target.getTextContentSize() === 0) included = false;
  if ($isElementNode(node)) {
    serialized.children = [];
    for (const child of node.getChildren()) {
      const childIncluded = $appendSelected(selection, child, serialized.children);

      if (
        !included &&
        childIncluded &&
        (mark || node.extractWithChild(child, selection, "clone"))
      ) {
        included = true;
      }
    }
  }

  const left = $isElementNode(node) && !mark && node.excludeFromCopy("html");

  if (included && !left) out.push(serialized);
  else if (serialized.children) out.push(...serialized.children);
  return included;
}

function $copyWithComments(
  editor: LexicalEditor,
  event: unknown,
): RangeSelection | null {
  const selection = $getSelection();

  if (
    !(event instanceof ClipboardEvent) ||
    !event.clipboardData ||
    !$isRangeSelection(selection) ||
    selection.isCollapsed()
  ) {
    return null;
  }
  // Without a comment in it, Lexical's own copy is the right one.
  if (!selection.getNodes().some((node) => $findMatchingParent(node, $isMarkNode))) {
    return null;
  }

  const nodes: Serialized[] = [];

  for (const child of $getRoot().getChildren()) {
    $appendSelected(selection, child, nodes);
  }
  if (!nodes.length) return null;
  event.preventDefault();
  event.clipboardData.setData("text/plain", selection.getTextContent());
  event.clipboardData.setData("text/html", $generateHtmlFromNodes(editor, selection));
  event.clipboardData.setData(
    "application/x-lexical-editor",
    JSON.stringify({ namespace: editor._config.namespace, nodes }),
  );
  return selection;
}

/** Copy and cut keep the comments on the text they take. */
export function EditorCommentCopyPlugin() {
  const [editor] = useLexicalComposerContext();

  useEffect(
    () =>
      mergeRegister(
        editor.registerCommand(
          COPY_COMMAND,
          (event) => $copyWithComments(editor, event) !== null,
          COMMAND_PRIORITY_LOW,
        ),
        editor.registerCommand(
          CUT_COMMAND,
          (event) => {
            const selection = $copyWithComments(editor, event);

            if (!selection) return false;
            if (editor.isEditable()) selection.removeText();
            return true;
          },
          COMMAND_PRIORITY_LOW,
        ),
      ),
    [editor],
  );
  return null;
}
