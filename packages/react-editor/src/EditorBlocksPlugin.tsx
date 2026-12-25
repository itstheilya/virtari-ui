import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { mergeRegister } from "@lexical/utils";
import {
  $createParagraphNode,
  $findMatchingParent,
  $getSelection,
  $isParagraphNode,
  $isRangeSelection,
  COMMAND_PRIORITY_LOW,
  DELETE_CHARACTER_COMMAND,
  INSERT_PARAGRAPH_COMMAND,
  KEY_ENTER_COMMAND,
  type ElementNode,
  type RangeSelection,
} from "lexical";
import { useEffect } from "react";
import {
  $isEditorCalloutNode,
  EditorCalloutNode,
} from "./nodes/EditorCalloutNode";
import {
  $isEditorToggleContentNode,
  $isEditorToggleNode,
  $isEditorToggleTitleNode,
  $normalizeEditorToggleNode,
  $unwrapEditorToggleNode,
  EditorToggleContentNode,
  EditorToggleNode,
  EditorToggleTitleNode,
} from "./nodes/EditorToggleNodes";

/** The callout or toggle title the caret is in, when the selection is a caret. */
function $caretBlock(selection: RangeSelection): ElementNode | null {
  if (!selection.isCollapsed()) return null;
  return $findMatchingParent(
    selection.anchor.getNode(),
    (node): node is ElementNode =>
      $isEditorCalloutNode(node) ||
      $isEditorToggleTitleNode(node) ||
      $isParagraphNode(node),
  );
}

function $isAtStart(selection: RangeSelection, block: ElementNode) {
  const { anchor } = selection;

  if (anchor.offset !== 0) return false;

  const node = anchor.getNode();

  return node.is(block) || node.is(block.getFirstDescendant());
}

/** The toggle a paragraph closes: it is the last block inside one. */
function $toggleEndedBy(block: ElementNode) {
  const content = block.getParent();
  const toggle = content?.getParent();

  return $isParagraphNode(block) &&
    $isEditorToggleContentNode(content) &&
    $isEditorToggleNode(toggle) &&
    block.getNextSibling() === null
    ? toggle
    : null;
}

/**
 * Enter and Backspace in callouts and toggles, as in the native editor:
 * an empty one becomes a paragraph, Enter at the very start pushes it down,
 * and an empty last line inside a toggle steps out of it.
 */
function $handleEnter(): boolean {
  const selection = $getSelection();

  if (!$isRangeSelection(selection)) return false;

  const block = $caretBlock(selection);

  if (!block) return false;

  const empty = block.getTextContent() === "";

  if ($isParagraphNode(block)) {
    const toggle = $toggleEndedBy(block);

    if (!toggle || !empty) return false;
    toggle.insertAfter(block);
    block.selectStart();
    return true;
  }

  if (empty) {
    if ($isEditorCalloutNode(block)) {
      block.collapseAtStart();
    } else {
      const toggle = block.getParent();

      if ($isEditorToggleNode(toggle)) $unwrapEditorToggleNode(toggle);
    }
    return true;
  }

  if ($isAtStart(selection, block)) {
    const target = $isEditorCalloutNode(block) ? block : block.getParent();

    // The caret stays with the text; the new line goes above it.
    target?.insertBefore($createParagraphNode());
    return true;
  }
  return false;
}

function $handleBackspace(isBackward: boolean): boolean {
  const selection = $getSelection();

  if (!isBackward || !$isRangeSelection(selection)) return false;

  const block = $caretBlock(selection);

  if (!block || !$isAtStart(selection, block)) return false;
  // Lexical would join the block onto the one above. Here it first becomes a paragraph.
  if ($isEditorCalloutNode(block) || $isEditorToggleTitleNode(block)) {
    return block.collapseAtStart();
  }

  const toggle = $toggleEndedBy(block);

  if (!toggle) return false;
  toggle.insertAfter(block);
  block.selectStart();
  return true;
}

/** Mod+Enter in a toggle title folds or unfolds it. */
function $handleToggleKey(event: KeyboardEvent | null): boolean {
  const selection = $getSelection();

  if (!event || !(event.metaKey || event.ctrlKey) || !$isRangeSelection(selection)) {
    return false;
  }

  const title = $findMatchingParent(
    selection.anchor.getNode(),
    $isEditorToggleTitleNode,
  );
  const toggle = title?.getParent();

  if (!$isEditorToggleNode(toggle)) return false;
  event.preventDefault();
  toggle.setOpen(!toggle.getOpen());
  return true;
}

/** Keeps toggles whole and gives callouts and toggles their keys. */
export function EditorBlocksPlugin() {
  const [editor] = useLexicalComposerContext();

  useEffect(
    () =>
      mergeRegister(
        editor.registerNodeTransform(EditorToggleNode, $normalizeEditorToggleNode),
        // A title or content left outside a toggle, by a paste or a deletion, becomes plain blocks.
        editor.registerNodeTransform(EditorToggleTitleNode, (node) => {
          if ($isEditorToggleNode(node.getParent())) return;

          const paragraph = $createParagraphNode();

          paragraph.append(...node.getChildren());
          node.replace(paragraph);
        }),
        editor.registerNodeTransform(EditorToggleContentNode, (node) => {
          if ($isEditorToggleNode(node.getParent())) return;
          for (const child of node.getChildren()) node.insertBefore(child);
          node.remove();
        }),
        editor.registerNodeTransform(EditorCalloutNode, (node) => {
          // A callout holds text. Blocks pasted into it follow it.
          const blocks = node
            .getChildren()
            .filter((child) => !child.isInline());

          for (const block of blocks.reverse()) node.insertAfter(block);
        }),
        editor.registerCommand(
          INSERT_PARAGRAPH_COMMAND,
          $handleEnter,
          COMMAND_PRIORITY_LOW,
        ),
        editor.registerCommand(
          DELETE_CHARACTER_COMMAND,
          $handleBackspace,
          COMMAND_PRIORITY_LOW,
        ),
        editor.registerCommand(
          KEY_ENTER_COMMAND,
          $handleToggleKey,
          COMMAND_PRIORITY_LOW,
        ),
      ),
    [editor],
  );

  return null;
}
