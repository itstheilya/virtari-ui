import { useTranslation } from "react-i18next";

/** Two-language copy for the site shell and landing page. */
export function useSite() {
  const { i18n } = useTranslation();
  const fa = i18n.language.startsWith("fa");
  const say = (en: string, persian: string) => (fa ? persian : en);
  const pick = (pair: readonly [string, string]) => pair[fa ? 1 : 0];
  const href = (page: string) => (fa ? `#/fa/${page}` : `#/${page}`);
  const number = (value: number) => value.toLocaleString(fa ? "fa-IR" : "en-US");
  return { fa, say, pick, href, number };
}
