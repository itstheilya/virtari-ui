import { I18nProvider } from "@react-aria/i18n";
import type { ReactNode } from "react";

/**
 * Applies a component's `locale` prop to everything below it. Weekday names,
 * digits, labels and arrow-key direction are read from the locale context, so
 * formatting with the prop alone would leave them in the browser's language.
 */
export function LocaleScope({
  locale,
  children,
}: {
  locale?: string;
  children: ReactNode;
}) {
  return locale ? (
    <I18nProvider locale={locale}>{children}</I18nProvider>
  ) : (
    <>{children}</>
  );
}
