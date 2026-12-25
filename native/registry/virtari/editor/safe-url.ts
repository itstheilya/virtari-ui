/* The same rule as the web editor: an address is kept only when its scheme cannot run code. */
const LINK_PROTOCOLS = ["http:", "https:", "mailto:", "sms:", "tel:"];

function readProtocol(value: string): string {
  // Browsers ignore whitespace and control characters inside a scheme.
  const compact = value.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  return /^[a-z][a-z0-9+.-]*:/i.exec(compact)?.[0].toLowerCase() ?? "";
}

/** True for web, mail, phone and relative addresses. False for `javascript:`, `data:` and the like. */
export function isSafeLinkUrl(value: string): boolean {
  const protocol = readProtocol(value);
  return !protocol || LINK_PROTOCOLS.includes(protocol);
}

/** The address of an image when it can be shown safely, or "". */
export function safeImageSource(value: string | null | undefined): string {
  const source = (value ?? "").trim();
  const protocol = readProtocol(source);
  if (!protocol || protocol === "http:" || protocol === "https:" || protocol === "blob:" || protocol === "file:") return source;
  return /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(source) ? source : "";
}
