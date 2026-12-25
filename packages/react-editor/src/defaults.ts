import {
  createLinkMatcherWithRegExp,
  type LinkMatcher,
} from "@lexical/react/LexicalAutoLinkPlugin";
import {
  CHECK_LIST,
  TRANSFORMERS,
  type ElementTransformer,
  type Transformer,
} from "@lexical/markdown";
import { OverflowNode } from "@lexical/overflow";
import {
  AutoLinkNode,
  LinkNode,
} from "@lexical/link";
import { ListItemNode, ListNode } from "@lexical/list";
import { CodeHighlightNode, CodeNode } from "@lexical/code";
import { MarkNode } from "@lexical/mark";
import { HeadingNode, QuoteNode } from "@lexical/rich-text";
import { TableCellNode, TableNode, TableRowNode } from "@lexical/table";
import {
  $createHorizontalRuleNode,
  $isHorizontalRuleNode,
  HorizontalRuleNode,
} from "@lexical/react/LexicalHorizontalRuleNode";
import { EditorMediaNode } from "./EditorMediaNode";
import { EditorBlockNode } from "./nodes/EditorBlockNode";
import { EditorCalloutNode } from "./nodes/EditorCalloutNode";
import { EditorMentionNode } from "./nodes/EditorMentionNode";
import {
  EditorToggleContentNode,
  EditorToggleNode,
  EditorToggleTitleNode,
} from "./nodes/EditorToggleNodes";
import {
  EDITOR_BLOCK_MARKDOWN_TRANSFORMERS,
  setDefaultEditorMarkdownScope,
} from "./nodes/markdown";
import { keepUnknownEditorNodes } from "./nodes/preserve";
import type {
  EditorUpdateOptions,
  InitialEditorStateType,
  Klass,
  LexicalEditor,
  LexicalNode,
  SerializedEditorState,
} from "lexical";
import { $generateNodesFromDOM } from "@lexical/html";
import { $convertFromMarkdownString } from "@lexical/markdown";
import {
  $createParagraphNode,
  $getRoot,
  $insertNodes,
} from "lexical";
import type {
  EditorCharacterLimitOptions,
  EditorFeatureOptions,
  EditorPreset,
  EditorValueFormat,
  ResolvedEditorFeatureOptions,
} from "./types";

const URL_MATCHER =
  /((https?:\/\/(www\.)?)|(www\.))[-A-Za-z0-9@:%._+~#=]{1,256}\.[A-Za-z0-9()]{1,24}\b([-A-Za-z0-9()@:%_+.~#?&//=]*)/;

const EMAIL_MATCHER =
  /(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@(([A-Za-z0-9-]+\.)+[A-Za-z]{2,})/;

export const DEFAULT_LINK_MATCHERS: LinkMatcher[] = [
  createLinkMatcherWithRegExp(URL_MATCHER, (text) =>
    text.startsWith("http") ? text : `https://${text}`,
  ),
  createLinkMatcherWithRegExp(EMAIL_MATCHER, (text) => `mailto:${text}`),
];

const HORIZONTAL_RULE: ElementTransformer = {
  dependencies: [HorizontalRuleNode],
  export: (node) => ($isHorizontalRuleNode(node) ? "---" : null),
  regExp: /^(?:---|\*\*\*|___)\s?$/,
  replace: (parentNode, _children, _match, isImport) => {
    const rule = $createHorizontalRuleNode();

    if (isImport || parentNode.getNextSibling() !== null) {
      parentNode.replace(rule);
    } else {
      parentNode.insertBefore(rule);
    }

    rule.selectNext();
  },
  type: "element",
};

// CHECK_LIST must precede the bullet transformer, which also matches "- [ ]",
// and the callout transformers must precede the quote, which also matches "> ".
export const DEFAULT_MARKDOWN_TRANSFORMERS: Transformer[] = [
  CHECK_LIST,
  HORIZONTAL_RULE,
  ...EDITOR_BLOCK_MARKDOWN_TRANSFORMERS,
  ...TRANSFORMERS,
];

setDefaultEditorMarkdownScope(DEFAULT_MARKDOWN_TRANSFORMERS);

/**
 * Nodes a stored document may hold whatever tools are on. They are always
 * registered, so a document opens the same in every editor; the tools that
 * make them are what a feature turns on.
 */
export const EDITOR_DOCUMENT_NODES: Array<Klass<LexicalNode>> = [
  EditorCalloutNode,
  EditorToggleNode,
  EditorToggleTitleNode,
  EditorToggleContentNode,
  EditorMentionNode,
  EditorBlockNode,
  // Comment marks carry no behavior of their own: the comments feature adds that.
  MarkNode,
];

/** Drop transformers whose nodes are not registered for the enabled features. */
export function resolveMarkdownTransformers(
  transformers: Transformer[],
  features: ResolvedEditorFeatureOptions,
) {
  const nodes = new Set<Klass<LexicalNode>>(buildEditorNodes(features));

  return transformers.filter((transformer) => {
    if (transformer === CHECK_LIST && !features.checklists) return false;
    return (
      !("dependencies" in transformer) ||
      transformer.dependencies.every((node) => nodes.has(node))
    );
  });
}

export const DEFAULT_CORE_FEATURES: ResolvedEditorFeatureOptions = {
  history: true,
  links: true,
  autoLinks: true,
  lists: true,
  checklists: true,
  tables: false,
  codeBlocks: true,
  media: false,
  horizontalRule: false,
  draggableBlocks: false,
  markdownShortcuts: true,
  tabIndentation: false,
  strictListIndent: false,
  tableCellMerge: true,
  tableCellBackgroundColor: true,
  tableHorizontalScroll: true,
  advancedTextFormats: false,
  textAlignment: false,
  fontFamily: false,
  fontSize: false,
  textColors: false,
  comments: false,
  shortcuts: false,
  maxIndent: 7,
  characterLimit: null,
};

export const DEFAULT_PRO_FEATURES: ResolvedEditorFeatureOptions = {
  ...DEFAULT_CORE_FEATURES,
  tables: true,
  media: true,
  horizontalRule: true,
  draggableBlocks: true,
  tabIndentation: true,
  advancedTextFormats: true,
  textAlignment: true,
  fontFamily: true,
  fontSize: true,
  textColors: true,
  comments: true,
  shortcuts: true,
};

function resolveCharacterLimit(
  value: EditorFeatureOptions["characterLimit"],
): EditorCharacterLimitOptions | null {
  if (typeof value === "number") {
    return {
      maxLength: value,
      charset: "UTF-16",
    };
  }

  if (!value) return null;

  return {
    maxLength: value.maxLength,
    charset: value.charset ?? "UTF-16",
  };
}

export function resolveEditorFeatures(
  preset: EditorPreset,
  features?: EditorFeatureOptions,
): ResolvedEditorFeatureOptions {
  const base =
    preset === "pro" ? DEFAULT_PRO_FEATURES : DEFAULT_CORE_FEATURES;

  const next: ResolvedEditorFeatureOptions = {
    ...base,
    ...features,
    maxIndent: features?.maxIndent ?? base.maxIndent,
    characterLimit: resolveCharacterLimit(features?.characterLimit),
  };

  if (next.autoLinks) next.links = true;
  if (next.checklists) next.lists = true;

  return next;
}

export function buildEditorNodes(
  features: ResolvedEditorFeatureOptions,
): Array<Klass<LexicalNode>> {
  const nodes: Array<Klass<LexicalNode>> = [
    HeadingNode,
    QuoteNode,
    ...EDITOR_DOCUMENT_NODES,
  ];

  if (features.links) {
    nodes.push(LinkNode);
  }

  if (features.autoLinks) {
    nodes.push(AutoLinkNode);
  }

  if (features.lists || features.checklists) {
    nodes.push(ListNode, ListItemNode);
  }

  if (features.codeBlocks) {
    nodes.push(CodeNode, CodeHighlightNode);
  }

  if (features.media) {
    nodes.push(EditorMediaNode);
  }

  if (features.horizontalRule) {
    nodes.push(HorizontalRuleNode);
  }

  if (features.tables) {
    nodes.push(TableNode, TableCellNode, TableRowNode);
  }

  if (features.characterLimit) {
    nodes.push(OverflowNode);
  }

  return nodes;
}

export function applySerializedEditorValue(
  editor: LexicalEditor,
  value: string | SerializedEditorState | null | undefined,
  format: EditorValueFormat,
  markdownTransformers: Transformer[],
  options?: EditorUpdateOptions,
) {
  if (value == null) return;

  if (format === "json") {
    const stored: unknown =
      typeof value === "string" ? JSON.parse(value) : value;
    // A node this editor has no class for is kept in a card, not refused.
    const editorState = editor.parseEditorState(
      keepUnknownEditorNodes(stored as SerializedEditorState, (type) =>
        editor._nodes.has(type),
      ),
    );
    editor.setEditorState(editorState);
    return;
  }

  if (typeof value !== "string") return;

  editor.update(() => {
    const root = $getRoot();
    root.clear();
    root.select();

    if (value.trim().length === 0) {
      root.append($createParagraphNode());
      return;
    }

    if (format === "markdown") {
      $convertFromMarkdownString(value, markdownTransformers);
      return;
    }

    const parser = new DOMParser();
    const dom = parser.parseFromString(value, "text/html");
    const nodes = $generateNodesFromDOM(editor, dom);

    if (nodes.length === 0) {
      root.append($createParagraphNode());
      return;
    }

    $insertNodes(nodes);
  }, options);
}

export function createInitialEditorState(
  initialValue: string | SerializedEditorState | null | undefined,
  initialValueFormat: EditorValueFormat,
  markdownTransformers: Transformer[],
): InitialEditorStateType | undefined {
  if (initialValue == null) return undefined;

  return (editor) => {
    applySerializedEditorValue(
      editor,
      initialValue,
      initialValueFormat,
      markdownTransformers,
    );
  };
}
