import { useEffect, useMemo, useRef, useState } from "react";
import { useEvent } from "@virtari-packages/native-utils";
import { countries, countriesByCode, type CountryCode } from "./countries";
import { afterEdit, normalizeDigits, readPhone, type PhoneInputValue } from "./phone";

export interface UsePhoneInputProps {
  /** E.164 (`+14155552671`) or a national number. */
  value?: string;
  defaultValue?: string;
  defaultCountry?: CountryCode;
  allowedCountries?: readonly CountryCode[];
  onChange?: (next: PhoneInputValue) => void;
  onValidityChange?: (isValid: boolean) => void;
  /** Turns Persian and Arabic digits into 0 to 9. */
  normalize?: boolean;
}

const digitsOf = (text: string) => text.replace(/[^\d+]/g, "");

/** The state of a phone field without its looks. */
export function usePhoneInput({ value, defaultValue = "", defaultCountry, allowedCountries, onChange, onValidityChange, normalize = true }: UsePhoneInputProps) {
  const allowed = useMemo(() => {
    if (!allowedCountries) return undefined;
    const known = allowedCountries.filter((code) => code in countriesByCode);
    return known.length ? known : ["us" as const];
  }, [allowedCountries]);
  const permitted = (code: CountryCode | undefined) => code !== undefined && code in countriesByCode && (!allowed || allowed.includes(code));
  const fallback: CountryCode = permitted(defaultCountry) ? defaultCountry! : permitted("us") ? "us" : allowed![0]!;
  const clean = (text: string) => (normalize ? normalizeDigits(text) : text);

  const [draft, setDraft] = useState(() => {
    const { country, national } = readPhone(clean(value ?? defaultValue), fallback, allowed);
    return { country, text: national };
  });
  const home = permitted(draft.country) ? draft.country : fallback;
  const own = readPhone(draft.text, home, allowed);
  // The text stays as it is being typed while the outside value means the same number.
  const outside = value === undefined ? undefined : clean(value);
  const same = outside === undefined || digitsOf(outside) === digitsOf(own.national) || outside === own.e164;
  const shown = same ? own : readPhone(outside, home, allowed);

  const change = (next: PhoneInputValue) => {
    setDraft({ country: next.country, text: next.national });
    if (next.country !== shown.country || next.national !== shown.national) onChange?.(next);
  };

  const validity = useEvent(onValidityChange);
  const was = useRef(shown.isValid);
  useEffect(() => {
    if (was.current === shown.isValid) return;
    was.current = shown.isValid;
    validity(shown.isValid);
  }, [shown.isValid, validity]);

  return {
    country: shown.country,
    countryEntry: countriesByCode[shown.country]!,
    value: shown,
    allCountries: countries,
    setNational: (text: string) => change(readPhone(afterEdit(shown.national, clean(text)), shown.country, allowed)),
    setCountry: (code: CountryCode) => {
      if (!permitted(code)) return;
      // A half-typed international number loses its old calling code.
      const text = shown.national.startsWith("+") ? digitsOf(shown.national).replace(countriesByCode[shown.country]!.dialCode, "").replace("+", "") : shown.national;
      change(readPhone(text, code, allowed));
    },
    reset: () => change(readPhone(clean(defaultValue), fallback, allowed)),
  } as const;
}
