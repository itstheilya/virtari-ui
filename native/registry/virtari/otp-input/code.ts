export type OtpInputType = "numeric" | "alphanumeric" | "alphabetic";

const ALLOWED: Record<OtpInputType, RegExp> = {
  numeric: /^\d$/,
  alphanumeric: /^[a-zA-Z0-9]$/,
  alphabetic: /^[a-zA-Z]$/,
};

function latin(char: string) {
  const code = char.charCodeAt(0);
  const zero = [0x0660, 0x06f0].find((start) => code >= start && code <= start + 9);
  return zero === undefined ? char : String(code - zero);
}

/** Keeps the characters that belong in the code, so a pasted "Your code is 123-456" becomes 123456. */
export const cleanCode = (value: string, type: OtpInputType, length: number, normalizeDigits: boolean) =>
  Array.from(value, (char) => (normalizeDigits ? latin(char) : char)).filter((char) => ALLOWED[type].test(char)).slice(0, length).join("");
