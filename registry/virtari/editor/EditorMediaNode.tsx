import {
  $applyNodeReplacement,
  $getState,
  $setState,
  createState,
  DecoratorNode,
  type DOMConversionMap,
  type DOMConversionOutput,
  type DOMExportOutput,
  type EditorConfig,
  type LexicalEditor,
  type LexicalNode,
  type NodeKey,
  type SerializedLexicalNode,
} from "lexical";
import type { ReactNode } from "react";
import { sanitizeMediaSource } from "./safe-url";

export type EditorMediaKind = "embed" | "image" | "video";

export type EditorMediaWidth = "small" | "wide" | "full";

/** What a media block may carry beyond its source and description. */
export interface EditorMediaOptions {
  /** A line shown under it. Without one, the description is shown, as before. */
  caption?: string;
  /** Default `full`. */
  width?: EditorMediaWidth;
  /** Width divided by height, so the page does not jump when it loads. */
  aspectRatio?: number;
}

export interface SerializedEditorMediaNode
  extends SerializedLexicalNode,
    EditorMediaOptions {
  alt: string;
  kind: EditorMediaKind;
  src: string;
  type: "vds-editor-media";
  version: 1;
}

/** What the native editor's document says about a media block that this node has no field for. */
export interface EditorMediaExtras {
  /** How deep it sits, 1 to 7. */
  indent?: number;
  align?: string;
  /** `video` only: the picture shown before it plays. */
  poster?: string;
  [field: string]: unknown;
}

/*
 * Kept in the node's state, where a document opened on a phone and saved as
 * Lexical puts it (`$.vds`), so it is stored and written back as it came.
 */
const mediaExtrasState = createState("vds", {
  parse: (value): EditorMediaExtras | null =>
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as EditorMediaExtras)
      : null,
});

const MAX_INDENT = 7;

function readIndent(value: unknown) {
  const indent = Math.floor(Number(value));

  return indent > 0 ? Math.min(MAX_INDENT, indent) : 0;
}

const SIDES = ["start", "center", "end", "justify", "left", "right"];

function readAlign(figure: Element | null | undefined) {
  const side = figure instanceof HTMLElement ? figure.style.textAlign : "";

  return SIDES.includes(side) ? side : "";
}

/** The indent, the side and the poster an element states, when it states any. */
function readExtras(
  figure: Element | null,
  media: Element | null,
): EditorMediaExtras | null {
  const indent = readIndent(figure?.getAttribute("data-indent"));
  const poster =
    media instanceof HTMLVideoElement
      ? sanitizeMediaSource("image", media.getAttribute("poster"))
      : "";

  const align = readAlign(figure);

  if (!indent && !poster && !align) return null;
  return {
    ...(indent ? { indent } : null),
    ...(poster ? { poster } : null),
    ...(align ? { align } : null),
  };
}

const DEFAULT_LABELS: Record<EditorMediaKind, string> = {
  embed: "Embed",
  image: "Image",
  video: "Video",
};

function normalizeOptions(options: EditorMediaOptions = {}): EditorMediaOptions {
  const { aspectRatio, caption, width } = options;
  const next: EditorMediaOptions = {};

  if (typeof caption === "string") next.caption = caption;
  if (width === "small" || width === "wide" || width === "full") {
    next.width = width;
  }
  if (typeof aspectRatio === "number" && aspectRatio > 0 && Number.isFinite(aspectRatio)) {
    next.aspectRatio = aspectRatio;
  }
  return next;
}

/** The ratio an element states: `data-aspect-ratio`, or its `width` and `height`. */
function readAspectRatio(element: Element | null | undefined) {
  if (!element) return undefined;

  const stated = Number(element.getAttribute("data-aspect-ratio"));
  const width = Number(element.getAttribute("width"));
  const height = Number(element.getAttribute("height"));

  if (stated > 0) return stated;
  return width > 0 && height > 0 ? width / height : undefined;
}

function readFigureOptions(
  element: HTMLElement,
  media: Element | null,
  kind: EditorMediaKind,
  alt: string,
): EditorMediaOptions {
  const caption = getFigureCaption(element);
  const width = element.getAttribute("data-width");
  // Earlier releases wrote the description, or the kind, as the caption.
  const repeated =
    element.dataset.vdsEditorMedia !== undefined &&
    (caption === alt || caption === DEFAULT_LABELS[kind]);

  return normalizeOptions({
    aspectRatio: readAspectRatio(media) ?? readAspectRatio(element),
    ...(caption && !repeated ? { caption } : null),
    ...(width ? { width: width as EditorMediaWidth } : null),
  });
}

function normalizeKind(kind: string | null | undefined): EditorMediaKind {
  if (kind === "embed" || kind === "video") return kind;
  return "image";
}

function getElementLabel(element: HTMLElement, fallback = "") {
  return (
    element.getAttribute("alt") ??
    element.getAttribute("aria-label") ??
    element.getAttribute("title") ??
    fallback
  );
}

function getFigureCaption(element: HTMLElement) {
  return element.querySelector("figcaption")?.textContent?.trim() ?? "";
}

function convertImageElement(element: HTMLElement): DOMConversionOutput {
  const image = element as HTMLImageElement;

  return {
    node: $createEditorMediaNode(
      "image",
      image.getAttribute("src") ?? "",
      getElementLabel(image),
      { aspectRatio: readAspectRatio(image) },
    ),
  };
}

function convertVideoElement(element: HTMLElement): DOMConversionOutput {
  const video = element as HTMLVideoElement;

  return {
    node: $createEditorMediaNode(
      "video",
      video.getAttribute("src") ?? "",
      getElementLabel(video),
    ).setExtras(readExtras(null, video)),
  };
}

function convertIframeElement(
  element: HTMLElement,
  kind: EditorMediaKind = "embed",
): DOMConversionOutput {
  const iframe = element as HTMLIFrameElement;

  return {
    node: $createEditorMediaNode(
      kind,
      iframe.getAttribute("src") ?? "",
      getElementLabel(iframe),
    ),
  };
}

function convertFigureElement(
  element: HTMLElement,
): DOMConversionOutput | null {
  const explicitKind = element.dataset.vdsEditorMedia;
  const mediaKind = explicitKind
    ? normalizeKind(explicitKind)
    : element.querySelector("iframe")
      ? "embed"
      : element.querySelector("video")
        ? "video"
        : "image";
  const mediaElement =
    mediaKind === "image"
      ? element.querySelector("img")
      : mediaKind === "video"
        ? element.querySelector("video, iframe")
        : element.querySelector("iframe");
  const caption = getFigureCaption(element);
  // A figure this editor wrote for media without a description says so: the kind it shows in its place is not one.
  const label = (media: HTMLElement) =>
    element.hasAttribute("data-unnamed") ? "" : getElementLabel(media, caption);

  if (!explicitKind && !mediaElement) {
    return null;
  }

  if (mediaElement instanceof HTMLImageElement) {
    return {
      node: $createEditorMediaNode(
        "image",
        mediaElement.getAttribute("src") ?? "",
        label(mediaElement),
        readFigureOptions(
          element,
          mediaElement,
          "image",
          label(mediaElement),
        ),
      ).setExtras(readExtras(element, mediaElement)),
    };
  }

  if (mediaElement instanceof HTMLVideoElement) {
    return {
      node: $createEditorMediaNode(
        "video",
        mediaElement.getAttribute("src") ?? "",
        label(mediaElement),
        readFigureOptions(
          element,
          mediaElement,
          "video",
          label(mediaElement),
        ),
      ).setExtras(readExtras(element, mediaElement)),
    };
  }

  if (mediaElement instanceof HTMLIFrameElement) {
    return {
      node: $createEditorMediaNode(
        mediaKind,
        mediaElement.getAttribute("src") ?? "",
        label(mediaElement),
        readFigureOptions(
          element,
          mediaElement,
          mediaKind,
          label(mediaElement),
        ),
      ).setExtras(readExtras(element, mediaElement)),
    };
  }

  return {
    node: $createEditorMediaNode(mediaKind, "", caption),
  };
}

function isDirectVideoSource(src: string) {
  const trimmed = src.trim().toLowerCase();

  if (!trimmed) return false;
  if (trimmed.startsWith("data:video/") || trimmed.startsWith("blob:")) {
    return true;
  }

  const path = trimmed.split(/[?#]/)[0] ?? "";
  return /\.(mp4|webm|ogg|ogv|mov|m4v)$/.test(path);
}

function getSourceLabel(src: string) {
  if (!src) return "No source";
  if (src.startsWith("data:")) return "Uploaded file";
  if (src.startsWith("blob:")) return "Local file";

  try {
    return new URL(src).hostname.replace(/^www\./, "");
  } catch {
    return src;
  }
}

function applyIframeAttributes(iframe: HTMLIFrameElement) {
  iframe.loading = "lazy";
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.setAttribute("allowfullscreen", "true");
}

export class EditorMediaNode extends DecoratorNode<ReactNode> {
  __alt: string;
  __kind: EditorMediaKind;
  __src: string;
  __options: EditorMediaOptions;

  static getType() {
    return "vds-editor-media";
  }

  static clone(node: EditorMediaNode) {
    return new EditorMediaNode(
      node.__kind,
      node.__src,
      node.__alt,
      node.__key,
      node.__options,
    );
  }

  static importDOM(): DOMConversionMap | null {
    return {
      figure: () => ({
        conversion: convertFigureElement,
        priority: 2,
      }),
      iframe: () => ({
        conversion: convertIframeElement,
        priority: 2,
      }),
      img: () => ({
        conversion: convertImageElement,
        priority: 2,
      }),
      video: () => ({
        conversion: convertVideoElement,
        priority: 2,
      }),
    };
  }

  static importJSON(serializedNode: SerializedLexicalNode): EditorMediaNode {
    const media = serializedNode as SerializedEditorMediaNode;

    // The base class reads the node's state (`$`), which holds what the native editor's document adds.
    return $createEditorMediaNode(
      media.kind,
      media.src,
      media.alt,
      media,
    ).updateFromJSON(serializedNode);
  }

  constructor(
    kind: EditorMediaKind,
    src = "",
    alt = "",
    key?: NodeKey,
    options?: EditorMediaOptions,
  ) {
    super(key);
    this.__kind = kind;
    this.__src = sanitizeMediaSource(kind, src);
    this.__alt = alt;
    this.__options = normalizeOptions(options);
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement("div");

    element.className = "vds-editor-media-block";
    element.dataset.kind = this.__kind;
    if (this.__options.width) element.dataset.width = this.__options.width;
    return element;
  }

  updateDOM(previous: EditorMediaNode, element: HTMLElement): false {
    if (previous.__options.width !== this.__options.width) {
      if (this.__options.width) element.dataset.width = this.__options.width;
      else delete element.dataset.width;
    }
    return false;
  }

  exportDOM(): DOMExportOutput {
    const figure = document.createElement("figure");
    const caption = document.createElement("figcaption");

    const { aspectRatio, caption: ownCaption, width } = this.__options;

    const extras = this.getExtras();
    const indent = readIndent(extras?.indent);
    const poster = sanitizeMediaSource(
      "image",
      typeof extras?.poster === "string" ? extras.poster : "",
    );

    figure.dataset.vdsEditorMedia = this.__kind;
    if (width) figure.dataset.width = width;
    if (indent) figure.dataset.indent = String(indent);
    if (!this.__alt) figure.dataset.unnamed = "";
    if (typeof extras?.align === "string" && SIDES.includes(extras.align)) {
      figure.style.textAlign = extras.align;
    }

    if (this.__kind === "image") {
      const image = document.createElement("img");

      if (this.__src) {
        image.src = this.__src;
      }
      image.alt = this.__alt;
      if (aspectRatio) {
        image.dataset.aspectRatio = String(aspectRatio);
        image.style.aspectRatio = String(aspectRatio);
      }
      figure.append(image);
      caption.textContent = this.__alt || "Image";
    } else if (this.__kind === "video" && isDirectVideoSource(this.__src)) {
      const video = document.createElement("video");

      video.controls = true;
      if (this.__src) {
        video.src = this.__src;
      }
      if (poster) video.poster = poster;
      if (this.__alt) {
        video.setAttribute("aria-label", this.__alt);
      }
      figure.append(video);
      caption.textContent = this.__alt || "Video";
    } else {
      const iframe = document.createElement("iframe");

      if (this.__src) {
        iframe.src = this.__src;
      }
      iframe.title = this.__alt || (this.__kind === "video" ? "Video" : "Embed");
      applyIframeAttributes(iframe);
      figure.append(iframe);
      caption.textContent = this.__alt || (this.__kind === "video" ? "Video" : "Embed");
    }

    // A node with its own caption writes that one, and none when it is empty.
    if (ownCaption === undefined) {
      figure.append(caption);
    } else if (ownCaption) {
      caption.textContent = ownCaption;
      figure.append(caption);
    }

    return { element: figure };
  }

  exportJSON(): SerializedEditorMediaNode {
    return {
      ...super.exportJSON(),
      alt: this.__alt,
      kind: this.__kind,
      src: this.__src,
      type: "vds-editor-media",
      version: 1,
      // Only what was set, so a document from an earlier release is written as it was.
      ...this.__options,
    };
  }

  getCaption(): string | undefined {
    return this.getLatest().__options.caption;
  }

  getWidth(): EditorMediaWidth | undefined {
    return this.getLatest().__options.width;
  }

  getAspectRatio(): number | undefined {
    return this.getLatest().__options.aspectRatio;
  }

  setOptions(options: EditorMediaOptions): this {
    const writable = this.getWritable();

    writable.__options = normalizeOptions({ ...writable.__options, ...options });
    return writable;
  }

  /** What the native editor's document adds: indent, alignment, a video's poster. Null when there is none. */
  getExtras(): EditorMediaExtras | null {
    return $getState(this, mediaExtrasState);
  }

  /** Null leaves the node as it is. */
  setExtras(extras: EditorMediaExtras | null): this {
    return extras ? $setState(this, mediaExtrasState, extras) : this;
  }

  getTextContent() {
    if (this.__alt) return this.__alt;
    if (this.__kind === "video") return "Video";
    if (this.__kind === "embed") return "Embed";
    return "Image";
  }

  isInline() {
    return false;
  }

  isIsolated() {
    return true;
  }

  isKeyboardSelectable() {
    return true;
  }

  decorate(_editor: LexicalEditor, _config: EditorConfig): ReactNode {
    const label =
      this.__kind === "video"
        ? "Video"
        : this.__kind === "embed"
          ? "Embed"
          : "Image";
    const detail = this.__alt || getSourceLabel(this.__src);
    const { aspectRatio, width } = this.__options;
    const shownCaption = this.__options.caption ?? this.__alt;
    const extras = this.getExtras();
    const poster = sanitizeMediaSource(
      "image",
      typeof extras?.poster === "string" ? extras.poster : "",
    );

    if (this.__kind === "image" && this.__src) {
      return (
        <figure
          className="vds-editor-media-figure"
          data-kind={this.__kind}
          data-width={width}
        >
          <img
            className="vds-editor-media-preview"
            src={this.__src}
            alt={this.__alt}
            style={aspectRatio ? { aspectRatio } : undefined}
          />
          {shownCaption ? (
            <figcaption className="vds-editor-media-caption">
              {shownCaption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    if (this.__kind === "video" && this.__src && isDirectVideoSource(this.__src)) {
      return (
        <figure
          className="vds-editor-media-figure"
          data-kind={this.__kind}
          data-width={width}
        >
          <video
            className="vds-editor-media-preview"
            src={this.__src}
            poster={poster || undefined}
            aria-label={this.__alt || undefined}
            controls
          />
          {shownCaption ? (
            <figcaption className="vds-editor-media-caption">
              {shownCaption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    if (this.__src && (this.__kind === "embed" || this.__kind === "video")) {
      return (
        <figure
          className="vds-editor-media-figure"
          data-kind={this.__kind}
          data-width={width}
        >
          <iframe
            className="vds-editor-media-frame"
            src={this.__src}
            title={this.__alt || label}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
          {shownCaption ? (
            <figcaption className="vds-editor-media-caption">
              {shownCaption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    return (
      <div className="vds-editor-media-card" data-kind={this.__kind}>
        <span className="vds-editor-media-kind">{label}</span>
        <span className="vds-editor-media-detail">{detail}</span>
      </div>
    );
  }
}

export function $createEditorMediaNode(
  kind: EditorMediaKind,
  src = "",
  alt = "",
  options?: EditorMediaOptions,
) {
  return $applyNodeReplacement(
    new EditorMediaNode(normalizeKind(kind), src, alt, undefined, options),
  );
}

export function $isEditorMediaNode(
  node: LexicalNode | null | undefined,
): node is EditorMediaNode {
  return node instanceof EditorMediaNode;
}
