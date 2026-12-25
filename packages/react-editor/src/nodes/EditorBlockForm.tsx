import { Button } from "@virtari-packages/react-button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@virtari-packages/react-dialog";
import { FileUpload } from "@virtari-packages/react-file-upload";
import {
  Icon,
  IconArrowDown,
  IconArrowUp,
  IconPlus,
  IconTrash,
  IconUpload,
} from "@virtari-packages/react-icons";
import { Input } from "@virtari-packages/react-input";
import { Textarea } from "@virtari-packages/react-textarea";
import { useId, useState } from "react";
import { readFileAsDataUrl } from "../read-file";
import { sanitizeFileSource, sanitizeMediaSource } from "../safe-url";
import { rewrite, type EditorFormBlockType } from "./block-edit";
import { Formula } from "./Formula";
import type { EditorNativeBlock } from "./serialized";

/** What the form calls the block, and what it calls one part of it. */
const COPY: Record<
  EditorFormBlockType,
  { title: string; description: string; part: string }
> = {
  carousel: {
    title: "Carousel",
    description: "Slides that are read one at a time. A slide can hold a picture.",
    part: "Slide",
  },
  file: {
    title: "File",
    description: "Choose a file, or give the address of one.",
    part: "",
  },
  math: {
    title: "Formula",
    description: "Write the formula in LaTeX.",
    part: "",
  },
  steps: {
    title: "Steps",
    description: "Numbered steps, in the order they are done.",
    part: "Step",
  },
  tabs: {
    title: "Tabs",
    description: "Texts that share one place, each under its own tab.",
    part: "Tab",
  },
};

interface Part {
  key: number;
  /** As it was stored: fields this form does not show are written back. */
  stored: Record<string, unknown>;
  title: string;
  body: string;
  src: string;
  alt: string;
}

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const string = (value: unknown) => (typeof value === "string" ? value : "");
const words = (value: unknown) =>
  typeof value === "string" ? value : string(record(value).text);

let last = 0;
const partOf = (value?: unknown): Part => {
  const stored = record(value);
  const image = record(stored.image);

  return {
    key: ++last,
    stored,
    title: words(stored.title),
    body: words(stored.body ?? stored.text),
    src: string(image.src),
    alt: string(image.alt),
  };
};

const createId = () => Math.random().toString(36).slice(2, 12);

/** The part as it is stored. Marks stay on the words that did not change. */
function toItem(part: Part, slide: boolean) {
  const { text, image: stored, ...rest } = part.stored;
  const src = slide ? sanitizeMediaSource("image", part.src) : "";
  const before = record(stored);
  const same = src === string(before.src);
  const { aspectRatio, ...picture } = before;
  const image = src
    ? { ...picture, ...(same && aspectRatio ? { aspectRatio } : null), src, alt: part.alt.trim() }
    : slide
      ? undefined
      : stored;

  return {
    ...rest,
    id: string(rest.id) || createId(),
    title: rewrite(rest.title ?? "", part.title),
    body: rewrite(rest.body ?? text ?? "", part.body),
    ...(image ? { image } : null),
  };
}

function PickFile({
  accept,
  label,
  onPick,
}: {
  accept?: Record<string, string[]>;
  label: string;
  onPick: (file: File) => void;
}) {
  return (
    <FileUpload.Root
      accept={accept}
      files={[]}
      maxFiles={1}
      multiple={false}
      onFilesChange={([file]) => {
        if (file) onPick(file);
      }}
    >
      <FileUpload.Trigger asChild>
        <Button
          type="button"
          variant="soft"
          size="sm"
          leftSection={<Icon icon={IconUpload} size="sm" />}
        >
          {label}
        </Button>
      </FileUpload.Trigger>
    </FileUpload.Root>
  );
}

export interface EditorBlockFormProps {
  block: EditorNativeBlock & { type: EditorFormBlockType };
  /** The block was just inserted. */
  fresh: boolean;
  onClose: () => void;
  onSave: (block: EditorNativeBlock) => void;
}

/** The form behind a file, a formula, tabs, steps and slides. */
export default function EditorBlockForm({
  block,
  fresh,
  onClose,
  onSave,
}: EditorBlockFormProps) {
  const id = useId();
  const copy = COPY[block.type];
  const slide = block.type === "carousel";
  const [text, setText] = useState(string(block.text));
  const [src, setSrc] = useState(string(block.src));
  const [bytes, setBytes] = useState(block.bytes);
  const [parts, setParts] = useState<Part[]>(() => {
    const stored = Array.isArray(block.items) ? block.items : [];

    return stored.length ? stored.map(partOf) : [partOf(), partOf()];
  });
  const [error, setError] = useState("");

  const change = (key: number, next: Partial<Part>) =>
    setParts((now) =>
      now.map((part) => (part.key === key ? { ...part, ...next } : part)),
    );
  const move = (index: number, by: number) =>
    setParts((now) => {
      const next = [...now];
      const [part] = next.splice(index, 1);

      if (part) next.splice(index + by, 0, part);
      return next;
    });
  const read = async (file: File, done: (url: string) => void) => {
    setError("");
    try {
      done(await readFileAsDataUrl(file));
    } catch {
      setError("The file could not be read.");
    }
  };

  const save = () => {
    if (block.type === "math") {
      if (!text.trim()) return setError("Write a formula first.");
      // `label` stands for an inline formula in a reader that does not draw it.
      const { label: _, ...rest } = block;
      return onSave({ ...rest, text: text.trim() });
    }
    if (block.type === "file") {
      const safe = sanitizeFileSource(src);

      if (!safe) return setError("Choose a file, or give a web address.");
      const { bytes: _, ...rest } = block;
      return onSave({
        ...rest,
        src: safe,
        text: text.trim() || safe.split(/[?#]/)[0]?.split("/").pop() || "File",
        ...(typeof bytes === "number" ? { bytes } : null),
      });
    }
    if (slide && parts.some((part) => part.src && !sanitizeMediaSource("image", part.src))) {
      return setError("A picture needs a web address or a file.");
    }
    if (parts.every((part) => !part.title.trim() && !part.body.trim() && !part.src)) {
      return setError(`Write something in one ${copy.part.toLowerCase()}.`);
    }
    onSave({ ...block, items: parts.map((part) => toItem(part, slide)) });
  };

  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent
        size="lg"
        animation="scale"
        responsive
        showCloseButton
        className="vds-editor-media-dialog"
        // The dialog lies in a block of the document in React's tree: its keys are its own.
        onKeyDown={(event) => event.stopPropagation()}
      >
        <DialogHeader variant="bordered">
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        <DialogBody className="vds-editor-media-dialog-body">
          {block.type === "math" ? (
            <>
              <label className="vds-editor-media-field" htmlFor={`${id}-text`}>
                <span>Formula</span>
                <Textarea
                  id={`${id}-text`}
                  dir="ltr"
                  rows={3}
                  value={text}
                  autoFocus
                  placeholder="E = mc^2"
                  onChange={(event) => setText(event.currentTarget.value)}
                />
              </label>
              {text.trim() ? (
                <div className="vds-editor-block-math" aria-live="polite">
                  <Formula source={text} block />
                </div>
              ) : null}
            </>
          ) : null}

          {block.type === "file" ? (
            <>
              <PickFile
                label="Choose a file"
                onPick={(file) =>
                  void read(file, (url) => {
                    setSrc(url);
                    setBytes(file.size);
                    setText(file.name);
                  })
                }
              />
              <label className="vds-editor-media-field" htmlFor={`${id}-src`}>
                <span>Address</span>
                <Input
                  id={`${id}-src`}
                  inputSize="sm"
                  dir="ltr"
                  value={src.startsWith("data:") ? "" : src}
                  placeholder={src.startsWith("data:") ? "The chosen file" : "https://example.com/report.pdf"}
                  onChange={(event) => {
                    setSrc(event.currentTarget.value);
                    setBytes(undefined);
                  }}
                />
              </label>
              <label className="vds-editor-media-field" htmlFor={`${id}-text`}>
                <span>Name</span>
                <Input
                  id={`${id}-text`}
                  inputSize="sm"
                  value={text}
                  onChange={(event) => setText(event.currentTarget.value)}
                />
              </label>
            </>
          ) : null}

          {copy.part ? (
            <>
              {parts.map((part, index) => {
                const name = `${copy.part} ${index + 1}`;

                return (
                  <fieldset key={part.key} className="vds-editor-block-part">
                    <legend className="vds-sr-only">{name}</legend>
                    <div className="vds-editor-block-part-head">
                      <span aria-hidden="true">{name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        color="contrast"
                        size="xs"
                        aria-label={`Move ${name} up`}
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                      >
                        <Icon icon={IconArrowUp} size="sm" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        color="contrast"
                        size="xs"
                        aria-label={`Move ${name} down`}
                        disabled={index === parts.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <Icon icon={IconArrowDown} size="sm" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        color="contrast"
                        size="xs"
                        aria-label={`Remove ${name}`}
                        disabled={parts.length === 1}
                        onClick={() =>
                          setParts((now) => now.filter(({ key }) => key !== part.key))
                        }
                      >
                        <Icon icon={IconTrash} size="sm" />
                      </Button>
                    </div>
                    <Input
                      inputSize="sm"
                      autoFocus={index === 0}
                      dir="auto"
                      aria-label={`Title of ${name}`}
                      placeholder="Title"
                      value={part.title}
                      onChange={(event) =>
                        change(part.key, { title: event.currentTarget.value })
                      }
                    />
                    <Textarea
                      dir="auto"
                      rows={2}
                      aria-label={`Text of ${name}`}
                      placeholder="Text"
                      value={part.body}
                      onChange={(event) =>
                        change(part.key, { body: event.currentTarget.value })
                      }
                    />
                    {slide ? (
                      <div className="vds-editor-block-part-image">
                        <Input
                          inputSize="sm"
                          dir="ltr"
                          aria-label={`Picture address of ${name}`}
                          placeholder={part.src.startsWith("data:") ? "The chosen picture" : "Picture address"}
                          value={part.src.startsWith("data:") ? "" : part.src}
                          onChange={(event) =>
                            change(part.key, { src: event.currentTarget.value })
                          }
                        />
                        <PickFile
                          accept={{ "image/*": [] }}
                          label="Picture"
                          onPick={(file) =>
                            void read(file, (url) => change(part.key, { src: url }))
                          }
                        />
                        {part.src ? (
                          <Input
                            inputSize="sm"
                            dir="auto"
                            aria-label={`Picture description of ${name}`}
                            placeholder="What the picture shows"
                            value={part.alt}
                            onChange={(event) =>
                              change(part.key, { alt: event.currentTarget.value })
                            }
                          />
                        ) : null}
                      </div>
                    ) : null}
                  </fieldset>
                );
              })}
              <Button
                type="button"
                variant="soft"
                size="sm"
                leftSection={<Icon icon={IconPlus} size="sm" />}
                onClick={() => setParts((now) => [...now, partOf()])}
              >
                {`Add ${copy.part.toLowerCase()}`}
              </Button>
            </>
          ) : null}

          {error ? (
            <div role="alert" className="vds-editor-media-error">
              {error}
            </div>
          ) : null}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="ghost" color="contrast" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" color="primary" size="sm" onClick={save}>
            {fresh ? "Insert" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
