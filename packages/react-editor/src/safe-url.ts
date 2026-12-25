const LINK_PROTOCOLS = ["http:", "https:", "mailto:", "sms:", "tel:"];

function readProtocol(value: string) {
  // Browsers ignore whitespace and control characters inside a scheme.
  const compact = value.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  return compact.match(/^[a-z][a-z0-9+.-]*:/i)?.[0].toLowerCase() ?? "";
}

export function isSafeLinkUrl(value: string) {
  const protocol = readProtocol(value);
  return (
    !protocol ||
    LINK_PROTOCOLS.includes(protocol) ||
    value === "about:blank"
  );
}

/** Return the source when its scheme is allowed for the media kind, or "". */
export function sanitizeMediaSource(
  kind: "embed" | "image" | "video",
  value: string | null | undefined,
) {
  const source = (value ?? "").trim();
  const protocol = readProtocol(source);

  if (!protocol || protocol === "http:" || protocol === "https:") return source;
  if (kind === "embed") return "";
  if (protocol === "blob:") return source;

  return new RegExp(`^data:${kind}/`, "i").test(source) ? source : "";
}

/** A file to download: a web address, or an upload kept in the document. */
export function sanitizeFileSource(value: string | null | undefined) {
  const source = (value ?? "").trim();
  const protocol = readProtocol(source);

  return !protocol || ["http:", "https:", "blob:", "data:"].includes(protocol)
    ? source
    : "";
}
