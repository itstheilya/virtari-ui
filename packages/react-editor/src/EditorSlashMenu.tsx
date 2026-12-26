import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch,
} from "@lexical/react/LexicalTypeaheadMenuPlugin";
import {
  useLexicalComposerContext,
} from "@lexical/react/LexicalComposerContext";
import {
  createPortal,
} from "react-dom";
import { useCallback, useMemo, useState } from "react";
import {
  Icon,
  IconAlertOctagon,
  IconAlertTriangle,
  IconBulb,
  IconCaretRight,
  IconCode,
  IconH1,
  IconH2,
  IconH3,
  IconInfoCircle,
  IconList,
  IconListCheck,
  IconListNumbers,
  IconListTree,
  IconLayoutNavbar,
  IconMath,
  IconMathFunction,
  IconNote,
  IconPaperclip,
  IconQuote,
  IconSeparatorHorizontal,
  IconSlideshow,
  IconStairs,
  IconTable,
  IconTypography,
} from "@virtari-packages/react-icons";
import { useEditorConfig } from "./context";
import { applyCallout, applyToggle } from "./nodes/commands";
import {
  applyBlockType,
  insertBlock,
  insertDefaultTable,
  insertInlineFormula,
  toggleBulletList,
  toggleCheckList,
  toggleNumberList,
} from "./editor-utils";
import { cn } from "@virtari-packages/utils";
import type {
  EditorSlashMenuItem,
  EditorSlashMenuProps,
} from "./types";

class SlashCommandOption extends MenuOption {
  item: EditorSlashMenuItem;

  constructor(item: EditorSlashMenuItem) {
    super(item.key);
    this.item = item;
  }
}

export function EditorSlashMenu({
  className,
  items,
}: EditorSlashMenuProps) {
  const [editor] = useLexicalComposerContext();
  const { features, readOnly } = useEditorConfig();
  const [queryString, setQueryString] = useState<string | null>(null);
  const matchSlash = useBasicTypeaheadTriggerMatch("/", {
    allowWhitespace: true,
    minLength: 0,
  });
  // A name can have spaces ("/heading 1"). A slash with a space after it is only a slash.
  const checkForSlashTriggerMatch = useCallback<typeof matchSlash>(
    (text, currentEditor) => {
      const match = matchSlash(text, currentEditor);

      return match && /^\s/.test(match.matchingString) ? null : match;
    },
    [matchSlash],
  );

  const defaultItems = useMemo<EditorSlashMenuItem[]>(
    () => {
      const next: EditorSlashMenuItem[] = [
        {
          key: "paragraph",
          title: "Paragraph",
          description: "Reset the current block to body text.",
          keywords: ["text", "body", "normal"],
          icon: IconTypography,
          run: (currentEditor) => applyBlockType(currentEditor, "paragraph"),
        },
        {
          key: "h1",
          title: "Heading 1",
          description: "Large page heading.",
          keywords: ["title", "hero"],
          icon: IconH1,
          run: (currentEditor) => applyBlockType(currentEditor, "h1"),
        },
        {
          key: "h2",
          title: "Heading 2",
          description: "Section heading.",
          keywords: ["subtitle", "section"],
          icon: IconH2,
          run: (currentEditor) => applyBlockType(currentEditor, "h2"),
        },
        {
          key: "h3",
          title: "Heading 3",
          description: "Subsection heading.",
          keywords: ["subheading"],
          icon: IconH3,
          run: (currentEditor) => applyBlockType(currentEditor, "h3"),
        },
        {
          key: "quote",
          title: "Quote",
          description: "Indented quotation block.",
          keywords: ["blockquote", "citation"],
          icon: IconQuote,
          run: (currentEditor) => applyBlockType(currentEditor, "quote"),
        },
      ];

      // Inside a callout these change its tone.
      next.push(
        {
          key: "callout",
          title: "Callout",
          description: "A tinted box for a note.",
          keywords: ["info", "note", "aside", "alert"],
          icon: IconInfoCircle,
          run: (currentEditor) => applyCallout(currentEditor, "info"),
        },
        {
          key: "callout-success",
          title: "Tip callout",
          description: "A callout for advice that helps.",
          keywords: ["success", "tip", "callout"],
          icon: IconBulb,
          run: (currentEditor) => applyCallout(currentEditor, "success"),
        },
        {
          key: "callout-warning",
          title: "Warning callout",
          description: "A callout for something to watch.",
          keywords: ["warning", "caution", "callout"],
          icon: IconAlertTriangle,
          run: (currentEditor) => applyCallout(currentEditor, "warning"),
        },
        {
          key: "callout-danger",
          title: "Danger callout",
          description: "A callout for something that can go wrong.",
          keywords: ["danger", "error", "callout"],
          icon: IconAlertOctagon,
          run: (currentEditor) => applyCallout(currentEditor, "danger"),
        },
        {
          key: "callout-neutral",
          title: "Plain callout",
          description: "A callout with no tone.",
          keywords: ["neutral", "important", "callout"],
          icon: IconNote,
          run: (currentEditor) => applyCallout(currentEditor, "neutral"),
        },
        {
          key: "toggle",
          title: "Toggle",
          description: "A section that folds under its title.",
          keywords: ["details", "collapse", "accordion", "fold"],
          icon: IconCaretRight,
          run: (currentEditor) => applyToggle(currentEditor),
        },
      );

      if (features.lists) {
        next.push(
          {
            key: "bullet",
            title: "Bulleted list",
            description: "Create an unordered list.",
            keywords: ["ul", "list", "bullet"],
            icon: IconList,
            run: (currentEditor) => toggleBulletList(currentEditor, "paragraph"),
          },
          {
            key: "number",
            title: "Numbered list",
            description: "Create an ordered list.",
            keywords: ["ol", "list", "number"],
            icon: IconListNumbers,
            run: (currentEditor) => toggleNumberList(currentEditor, "paragraph"),
          },
        );
      }

      if (features.checklists) {
        next.push({
          key: "check",
          title: "Checklist",
          description: "Track tasks with checkboxes.",
          keywords: ["todo", "task"],
          icon: IconListCheck,
          run: (currentEditor) => toggleCheckList(currentEditor, "paragraph"),
        });
      }

      if (features.codeBlocks) {
        next.push({
          key: "code",
          title: "Code block",
          description: "Insert a fenced code block.",
          keywords: ["snippet", "code"],
          icon: IconCode,
          run: (currentEditor) => applyBlockType(currentEditor, "code"),
        });
      }

      if (features.horizontalRule) {
        next.push({
          key: "divider",
          title: "Divider",
          description: "Insert a horizontal rule.",
          keywords: ["rule", "separator", "hr"],
          icon: IconSeparatorHorizontal,
          run: (currentEditor) => insertBlock(currentEditor, "divider"),
        });
      }

      if (features.tables) {
        next.push({
          key: "table",
          title: "Table",
          description: "Insert a 3 x 3 table with headers.",
          keywords: ["grid", "columns", "rows"],
          icon: IconTable,
          run: (currentEditor) => insertDefaultTable(currentEditor),
        });
      }

      next.push(
        {
          key: "math",
          title: "Formula",
          description: "A formula on its own line, in LaTeX.",
          keywords: ["math", "equation", "latex", "katex"],
          icon: IconMathFunction,
          run: (currentEditor) => insertBlock(currentEditor, "math"),
        },
        {
          key: "math-inline",
          title: "Formula in the line",
          description: "A formula between words.",
          keywords: ["math", "equation", "latex", "inline"],
          icon: IconMath,
          run: (currentEditor) => insertInlineFormula(currentEditor),
        },
        {
          key: "toc",
          title: "Table of contents",
          description: "The headings of this document, as links.",
          keywords: ["contents", "outline", "toc"],
          icon: IconListTree,
          run: (currentEditor) => insertBlock(currentEditor, "toc"),
        },
        {
          key: "tabs",
          title: "Tabs",
          description: "Texts that share one place.",
          keywords: ["tab", "switch"],
          icon: IconLayoutNavbar,
          run: (currentEditor) => insertBlock(currentEditor, "tabs"),
        },
        {
          key: "steps",
          title: "Steps",
          description: "Numbered steps with a title and a text.",
          keywords: ["stepper", "guide", "how to"],
          icon: IconStairs,
          run: (currentEditor) => insertBlock(currentEditor, "steps"),
        },
      );

      if (features.media) {
        next.push(
          {
            key: "file",
            title: "File",
            description: "A file to download.",
            keywords: ["attachment", "upload", "pdf", "document"],
            icon: IconPaperclip,
            run: (currentEditor) => insertBlock(currentEditor, "file"),
          },
          {
            key: "carousel",
            title: "Carousel",
            description: "Slides with pictures and text.",
            keywords: ["slides", "gallery", "slider"],
            icon: IconSlideshow,
            run: (currentEditor) => insertBlock(currentEditor, "carousel"),
          },
        );
      }

      return next;
    },
    [features],
  );

  const sourceItems = items ?? defaultItems;
  const normalizedQuery = (queryString ?? "").replace(/\s+/g, " ").toLowerCase();

  const options = useMemo(
    () =>
      sourceItems
        .filter((item) => {
          if (!normalizedQuery) return true;
          const names = [item.key, item.title, ...(item.keywords ?? [])];
          // After a space only names count, so a sentence that goes on closes the menu.
          const words = normalizedQuery.includes(" ")
            ? names
            : [...names, item.description ?? ""];

          return words.some((each) => each.toLowerCase().includes(normalizedQuery));
        })
        .map((item) => new SlashCommandOption(item)),
    [normalizedQuery, sourceItems],
  );

  if (readOnly) return null;

  return (
    <LexicalTypeaheadMenuPlugin<SlashCommandOption>
      options={options}
      onQueryChange={setQueryString}
      triggerFn={checkForSlashTriggerMatch}
      anchorClassName="vds-editor-slash-anchor"
      onSelectOption={(option, queryNode, closeMenu) => {
        queryNode?.remove();
        option.item.run(editor);
        closeMenu();
      }}
      menuRenderFn={(
        anchorElementRef,
        { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex, options: menuOptions },
      ) =>
        anchorElementRef.current && menuOptions.length > 0
          ? createPortal(
              <div
                className={cn("vds-editor-slash-menu", className)}
                data-radius-host=""
              >
                {menuOptions.map((option, index) => (
                  <button
                    key={option.key}
                    ref={option.setRefElement}
                    id={`typeahead-item-${index}`}
                    type="button"
                    role="option"
                    aria-selected={selectedIndex === index}
                    tabIndex={-1}
                    className="vds-editor-slash-option"
                    data-active={selectedIndex === index || undefined}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      selectOptionAndCleanUp(option);
                    }}
                    onMouseEnter={() => setHighlightedIndex(index)}
                  >
                    {option.item.icon ? (
                      <span className="vds-editor-slash-option-icon">
                        <Icon icon={option.item.icon} size="sm" />
                      </span>
                    ) : null}
                    <span className="vds-editor-slash-option-copy">
                      <span className="vds-editor-slash-option-title">
                        {option.item.title}
                      </span>
                      {option.item.description ? (
                        <span className="vds-editor-slash-option-description">
                          {option.item.description}
                        </span>
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>,
              anchorElementRef.current,
            )
          : null
      }
    />
  );
}
