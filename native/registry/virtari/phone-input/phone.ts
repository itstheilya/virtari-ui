import { AsYouType, isValidPhoneNumber, parsePhoneNumberFromString, type CountryCode as LibCountry } from "libphonenumber-js/min";
import { countriesByCode, type CountryCode } from "./countries";

const lib = (country: CountryCode) => country.toUpperCase() as LibCountry;

/** Turns Persian and Arabic digits into 0 to 9. */
export const normalizeDigits = (input: string) =>
  input.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) & 0xf));

/** The number in E.164 form, or null when it is not valid for the country. */
export function toE164(value: string, country: CountryCode): string | null {
  const number = parsePhoneNumberFromString(normalizeDigits(value), lib(country));
  return number?.isValid() ? number.number : null;
}

export const isValidPhone = (value: string, country?: CountryCode): boolean =>
  isValidPhoneNumber(normalizeDigits(value), country ? lib(country) : undefined);

export interface PhoneInputValue {
  country: CountryCode;
  /** As shown in the field, spaced for the country. */
  national: string;
  /** `+14155552671`, or null until the number is complete and valid. */
  e164: string | null;
  isValid: boolean;
}

/** Reads a number the way it was typed. A leading + picks the country, and once complete the number is shown in national form. */
export function readPhone(raw: string, selected: CountryCode, allowed?: readonly CountryCode[]): PhoneInputValue {
  const digits = raw.replace(/(?!^)\+|[^\d+]/g, "");
  const international = digits.startsWith("+");
  const typed = international ? new AsYouType() : new AsYouType(lib(selected));
  const text = typed.input(digits);
  const number = typed.getNumber();
  const found = (number?.country ?? (international ? typed.getCountry() : undefined))?.toLowerCase();
  const usable = found !== undefined && found in countriesByCode && (!allowed || allowed.includes(found as CountryCode));
  const isValid = (number?.isValid() ?? false) && (usable || (!found && !allowed));
  return {
    // While it is being typed, a national number says nothing about the country.
    country: usable && (international || isValid) ? found as CountryCode : selected,
    national: international && isValid && usable ? number!.formatNational() : text,
    e164: isValid ? number!.number : null,
    isValid,
  };
}

const count = (text: string) => text.replace(/\D/g, "").length;

/** Deleting a bracket or space that formatting put there would bring it straight back, so it takes the digit before it. */
export function afterEdit(before: string, after: string): string {
  if (after.length >= before.length || count(after) !== count(before) || !after) return after;
  let at = 0;
  while (at < after.length && after[at] === before[at]) at++;
  const digit = after.slice(0, at).search(/\d\D*$/);
  return digit < 0 ? after : after.slice(0, digit) + after.slice(digit + 1);
}
