import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { $isHeadingNode } from "@lexical/rich-text";
import {
  IconDownload,
  IconFile,
  IconPencil,
} from "@virtari-packages/react-icons";
import { Button } from "@virtari-packages/react-button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@virtari-packages/react-tabs";
import { $getRoot, $isElementNode, type LexicalNode, type NodeKey } from "lexical";
import {
  Fragment,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { isSafeLinkUrl, sanitizeFileSource, sanitizeMediaSource } from "../safe-url";
import { EDITOR_THEME } from "../theme";
import {
  hasBlockForm,
  isBlockFresh,
  leaveBlock,
  saveBlock,
  type EditorFormBlockType,
} from "./block-edit";
import { highlightColorValue, textColorValue } from "./colors";
import { Formula } from "./Formula";
import type { EditorNativeBlock } from "./serialized";

const EditorBlockForm = lazy(() => import("./EditorBlockForm"));

/*
 * How a file, a formula, a table of contents, tabs, steps and slides look: the
 * same measures as in the native editor (docs/editor-content.md). Loaded only when a
 * document holds one. Everything in a block is data from a document, so a
 * field is used only when it has the type it should have.
 */
interface Mark {
  type: string;
  start: number;
  end: number;
  href?: unknown;
  color?: unknown;
}
interface Words {
  text: string;
  marks: Mark[];
}
interface Item {
  title: Words;
  body: Words;
  image: { src: string; alt: string; aspectRatio: number } | null;
}

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const string = (value: unknown) => (typeof value === "string" ? value : "");

function wordsOf(value: unknown): Words {
  if (typeof value === "string") return { text: value, marks: [] };
  const { text, marks } = record(value);

  return {
    text: string(text),
    marks: (Array.isArray(marks) ? marks : []).filter(
      (mark): mark is Mark =>
        typeof record(mark).type === "string" &&
        Number.isInteger(record(mark).start) &&
        Number.isInteger(record(mark).end),
    ),
  };
}

function itemsOf(block: EditorNativeBlock): Item[] {
  return (Array.isArray(block.items) ? block.items : []).map((entry) => {
    const { title, body, text, image } = record(entry);
    const { src, alt, aspectRatio } = record(image);
    const safe = sanitizeMediaSource("image", string(src));

    return {
      title: wordsOf(title),
      body: wordsOf(body ?? text),
      image: safe
        ? {
            src: safe,
            alt: string(alt),
            aspectRatio:
              typeof aspectRatio === "number" && aspectRatio > 0
                ? aspectRatio
                : 16 / 9,
          }
        : null,
    };
  });
}

const MARK_CLASS: Record<string, string | undefined> = {
  bold: EDITOR_THEME.text?.bold,
  italic: EDITOR_THEME.text?.italic,
  underline: EDITOR_THEME.text?.underline,
  strike: EDITOR_THEME.text?.strikethrough,
  code: EDITOR_THEME.text?.code,
  sub: EDITOR_THEME.text?.subscript,
  sup: EDITOR_THEME.text?.superscript,
  highlight: EDITOR_THEME.text?.highlight,
  mention: "vds-editor-mention",
};

/** A key of the theme, or a hex color. Any other CSS is left out. */
const colorOf = (value: unknown, named: (key: string) => string | null) => {
  const color = string(value);

  return named(color) ?? (/^#[\da-f]{3,8}$/i.test(color) ? color : undefined);
};

/** The text cut where a mark starts or ends, each piece with the marks over it. */
function Marked({ words: { text, marks } }: { words: Words }) {
  const cuts = [
    ...new Set([0, text.length, ...marks.flatMap((mark) => [mark.start, mark.end])]),
  ]
    .filter((at) => at >= 0 && at <= text.length)
    .sort((a, b) => a - b);

  return cuts.slice(0, -1).map((start, index) => {
    const piece = text.slice(start, cuts[index + 1]);
    const over = marks.filter((mark) => mark.start <= start && mark.end > start);

    if (!over.length) return <Fragment key={start}>{piece}</Fragment>;

    const style: CSSProperties = {};
    let href = "";

    for (const mark of over) {
      if (mark.type === "color") style.color = colorOf(mark.color, textColorValue);
      if (mark.type === "highlight") {
        style.backgroundColor = colorOf(mark.color, highlightColorValue);
      }
      if (mark.type === "link" && isSafeLinkUrl(string(mark.href))) {
        href = string(mark.href);
      }
    }
    const className =
      over.map((mark) => MARK_CLASS[mark.type]).filter(Boolean).join(" ") ||
      undefined;

    return href ? (
      <a
        key={start}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={[EDITOR_THEME.link, className].filter(Boolean).join(" ")}
        style={style}
      >
        {piece}
      </a>
    ) : (
      <span key={start} className={className} style={style}>
        {piece}
      </span>
    );
  });
}

function ItemWords({ item }: { item: Item }) {
  return (
    <>
      {item.title.text ? (
        <p className="vds-editor-block-item-title">
          <Marked words={item.title} />
        </p>
      ) : null}
      {item.body.text ? (
        <p className="vds-editor-block-item-body">
          <Marked words={item.body} />
        </p>
      ) : null}
    </>
  );
}

const UNITS = ["B", "KB", "MB", "GB", "TB"];
function fileSize(bytes: unknown) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return "";
  }
  let size = bytes;
  let unit = 0;

  while (size >= 1024 && unit < UNITS.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${unit && size < 10 ? size.toFixed(1) : Math.round(size)} ${UNITS[unit]}`;
}

function FileBlock({ block }: { block: EditorNativeBlock }) {
  const href = sanitizeFileSource(string(block.src)) || undefined;
  const held = /^(blob|data):/i.test(href ?? "");
  const size = fileSize(block.bytes);
  const inside = (
    <>
      <span className="vds-editor-block-file-icon" aria-hidden="true">
        <IconFile size={20} />
      </span>
      <span className="vds-editor-block-file-words">
        <span className="vds-editor-block-file-name">
          {string(block.text) || "File"}
        </span>
        {size ? <span className="vds-editor-block-file-size">{size}</span> : null}
      </span>
      {href ? <IconDownload size={18} aria-hidden="true" /> : null}
    </>
  );

  return href ? (
    <a
      className="vds-editor-block-file"
      href={href}
      // A file kept in the document is saved, never opened as a page.
      {...(held
        ? { download: string(block.text) || "File" }
        : { target: "_blank", rel: "noopener noreferrer" })}
    >
      {inside}
    </a>
  ) : (
    <div className="vds-editor-block-file">{inside}</div>
  );
}

interface Heading {
  key: string;
  text: string;
  level: number;
}

function ContentsBlock() {
  const [editor] = useLexicalComposerContext();
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const read = () => {
      const found: Heading[] = [];
      const walk = (node: LexicalNode) => {
        if ($isHeadingNode(node)) {
          const text = node.getTextContent().trim();

          if (text) {
            found.push({
              key: node.getKey(),
              text,
              level: Number(node.getTag().slice(1)),
            });
          }
        } else if ($isElementNode(node)) node.getChildren().forEach(walk);
      };

      walk($getRoot());
      setHeadings((now) =>
        JSON.stringify(now) === JSON.stringify(found) ? now : found,
      );
    };

    editor.getEditorState().read(read);
    return editor.registerUpdateListener(({ editorState }) =>
      editorState.read(read),
    );
  }, [editor]);

  const top = Math.min(6, ...headings.map((heading) => heading.level));

  return (
    <nav className="vds-editor-block-contents" aria-label="Table of contents">
      {headings.length ? (
        headings.map((heading) => (
          <button
            key={heading.key}
            type="button"
            className="vds-editor-block-contents-row"
            data-top={heading.level === top || undefined}
            style={
              { "--vds-editor-contents-step": heading.level - top } as CSSProperties
            }
            onClick={() =>
              editor.getElementByKey(heading.key)?.scrollIntoView({ block: "start" })
            }
          >
            {heading.text}
          </button>
        ))
      ) : (
        <span className="vds-editor-block-contents-row">No headings yet</span>
      )}
    </nav>
  );
}

function TabsBlock({ items }: { items: Item[] }) {
  return (
    <Tabs defaultValue="0" className="vds-editor-block-tabs">
      <TabsList variant="underline" size="sm">
        {items.map((item, index) => (
          <TabsTrigger key={index} value={String(index)}>
            {item.title.text || `Tab ${index + 1}`}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item, index) => (
        <TabsContent key={index} value={String(index)}>
          <ItemWords item={{ ...item, title: { text: "", marks: [] } }} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

function StepsBlock({ items }: { items: Item[] }) {
  return (
    <ol className="vds-editor-block-steps">
      {items.map((item, index) => (
        <li key={index} className="vds-editor-block-step">
          <span className="vds-editor-block-step-mark" aria-hidden="true">
            <span className="vds-editor-block-step-number">{index + 1}</span>
          </span>
          <div className="vds-editor-block-step-words">
            <ItemWords item={item} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function CarouselBlock({ items }: { items: Item[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);

  return (
    <div className="vds-editor-block-carousel">
      <div
        ref={track}
        className="vds-editor-block-slides"
        role="group"
        aria-label="Slides"
        tabIndex={0}
        onScroll={({ currentTarget }) =>
          setOpen(
            Math.round(
              Math.abs(currentTarget.scrollLeft) /
                Math.max(1, currentTarget.clientWidth),
            ),
          )
        }
      >
        {items.map((item, index) => (
          <div
            key={index}
            className="vds-editor-block-slide"
            role="group"
            aria-label={`${index + 1} of ${items.length}`}
          >
            {item.image ? (
              <img
                src={item.image.src}
                alt={item.image.alt}
                loading="lazy"
                draggable={false}
                style={{ aspectRatio: item.image.aspectRatio }}
              />
            ) : null}
            <ItemWords item={item} />
          </div>
        ))}
      </div>
      {items.length > 1 ? (
        <div className="vds-editor-block-dots">
          {items.map((_, index) => (
            <button
              key={index}
              type="button"
              className="vds-editor-block-dot"
              aria-label={`Slide ${index + 1}`}
              aria-current={index === open || undefined}
              onClick={() =>
                track.current?.children[index]?.scrollIntoView({
                  block: "nearest",
                  inline: "start",
                })
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface DrawnProps {
  block: EditorNativeBlock;
  inline: boolean;
  /** Drawn for a block with nothing in it to draw. */
  fallback: ReactNode;
}

function Drawn({ block, inline, fallback }: DrawnProps) {
  if (block.type === "math" && string(block.text)) {
    const Tag = inline ? "span" : "div";

    return (
      <Tag className="vds-editor-block-math">
        <Formula source={string(block.text)} block={!inline} />
      </Tag>
    );
  }
  if (inline) return fallback;
  if (block.type === "file") return <FileBlock block={block} />;
  if (block.type === "toc") return <ContentsBlock />;

  const items = itemsOf(block);

  if (!items.length) return fallback;
  if (block.type === "tabs") return <TabsBlock items={items} />;
  if (block.type === "steps") return <StepsBlock items={items} />;
  if (block.type === "carousel") return <CarouselBlock items={items} />;
  return fallback;
}

export interface EditorBlockViewProps extends DrawnProps {
  nodeKey: NodeKey;
}

export default function EditorBlockView({
  nodeKey,
  ...props
}: EditorBlockViewProps) {
  const [editor] = useLexicalComposerContext();
  const editable = useLexicalEditable();
  const { block, inline } = props;
  const editButton = useRef<HTMLButtonElement>(null);
  const [fresh] = useState(() => isBlockFresh(editor, nodeKey));
  const [open, setOpen] = useState(fresh);
  const drawn = <Drawn {...props} />;

  if (!editable || !hasBlockForm(block.type)) return drawn;

  const name = { carousel: "slides", file: "file", math: "formula", steps: "steps", tabs: "tabs" }[block.type];
  const edit = {
    ref: editButton,
    type: "button" as const,
    "aria-label": `Edit ${name}`,
    onClick: () => setOpen(true),
  };

  return (
    <>
      {inline ? (
        <button {...edit} className="vds-editor-block-inline-edit">
          {drawn}
        </button>
      ) : (
        <>
          {drawn}
          <Button
            {...edit}
            className="vds-editor-block-edit"
            variant="soft"
            color="contrast"
            size="xs"
          >
            <IconPencil size={16} aria-hidden="true" />
          </Button>
        </>
      )}
      {open ? (
        <Suspense fallback={null}>
          <EditorBlockForm
            block={block as EditorNativeBlock & { type: EditorFormBlockType }}
            fresh={isBlockFresh(editor, nodeKey)}
            onClose={() => {
              setOpen(false);
              leaveBlock(editor, nodeKey);
            }}
            onSave={(next) => {
              setOpen(false);
              saveBlock(editor, nodeKey, next);
            }}
          />
        </Suspense>
      ) : null}
    </>
  );
}
