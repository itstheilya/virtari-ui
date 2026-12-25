import { $setBlocksType } from "@lexical/selection";
import {
  $findMatchingParent,
  $getRoot,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  type LexicalEditor,
} from "lexical";
import {
  $createEditorCalloutNode,
  $isEditorCalloutNode,
} from "./EditorCalloutNode";
import {
  $createEditorToggleContentNode,
  $createEditorToggleNode,
  $createEditorToggleTitleNode,
  $isEditorToggleTitleNode,
} from "./EditorToggleNodes";
import type { EditorCalloutTone } from "./serialized";

/** An open toggle with an empty title and nothing inside. */
export function $createEditorToggle() {
  const toggle = $createEditorToggleNode(true);
  const title = $createEditorToggleTitleNode();
  const content = $createEditorToggleContentNode();

  toggle.append(title, content);
  return { toggle, title, content };
}

/**
 * Turns the block the caret is in into a callout of the given tone, or
 * changes the tone of the callout it is already in.
 */
export function applyCallout(
  editor: LexicalEditor,
  tone: EditorCalloutTone = "info",
) {
  editor.update(() => {
    const selection = $getSelection();

    if (!$isRangeSelection(selection)) return;

    const current = $findMatchingParent(
      selection.anchor.getNode(),
      $isEditorCalloutNode,
    );

    if (current) {
      current.setTone(tone);
      return;
    }
    $setBlocksType(selection, () => $createEditorCalloutNode(tone));
  });
}

/** Turns the block the caret is in into the title of a new toggle. */
export function applyToggle(editor: LexicalEditor) {
  editor.update(() => {
    const selection = $getSelection();

    if (!$isRangeSelection(selection)) return;

    const anchorNode = selection.anchor.getNode();

    if ($findMatchingParent(anchorNode, $isEditorToggleTitleNode)) return;

    const block =
      anchorNode.getKey() === "root"
        ? null
        : anchorNode.getTopLevelElementOrThrow();
    const { toggle, title } = $createEditorToggle();

    // Code holds highlighted tokens, which mean nothing in a title.
    if ($isElementNode(block) && block.getType() !== "code") {
      const holdsText = block
        .getChildren()
        .every((child) => child.isInline());

      if (holdsText) {
        title.append(...block.getChildren());
        block.replace(toggle);
        title.selectEnd();
        return;
      }
    }
    if (block) block.insertAfter(toggle);
    else $getRoot().append(toggle);
    title.selectEnd();
  });
}
