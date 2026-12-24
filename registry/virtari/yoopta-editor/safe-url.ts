function readProtocol(value: string) {
  // Browsers ignore whitespace and control characters inside a scheme.
  const compact = value.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  return compact.match(/^[a-z][a-z0-9+.-]*:/i)?.[0].toLowerCase() ?? "";
}

function safeUrl(value: unknown, protocols: string[]) {
  if (typeof value !== "string") return undefined;
  const protocol = readProtocol(value);
  return !protocol || protocols.includes(protocol) ? value : undefined;
}

/** Stored documents are untrusted: drop script-capable link schemes. */
export function safeLinkUrl(value: unknown) {
  return safeUrl(value, ["http:", "https:", "mailto:", "sms:", "tel:"]);
}

/** File blocks also accept uploads kept as blob or data URLs. */
export function safeFileUrl(value: unknown) {
  return safeUrl(value, ["http:", "https:", "blob:", "data:"]);
}

export function safeFrameUrl(value: unknown) {
  return safeUrl(value, ["http:", "https:"]);
}
