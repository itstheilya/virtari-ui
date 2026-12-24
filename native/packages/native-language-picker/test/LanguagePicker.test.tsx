import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { LanguageLabel, LanguagePicker, languages, localeToFlag, resolveLanguage } from "../src";

const options = () => screen.getAllByRole("option").length;

test("the table is whole: unique tags, names in every language, regions told apart", () => {
  expect(languages.length).toBeGreaterThan(230);
  expect(new Set(languages.map((entry) => entry.locale)).size).toBe(languages.length);
  expect(new Set(languages.map((entry) => entry.english)).size).toBe(languages.length);
  for (const { locale, english, native, names } of languages) expect({ locale, ok: !!(english && native && names.fa && names.ar) }).toEqual({ locale, ok: true });
});

test("tags resolve, falling back to their language", () => {
  expect(localeToFlag("fa-IR")).toBe("ir");
  expect(resolveLanguage("de_LI")?.locale).toBe("de");
  expect(localeToFlag("eo")).toBeNull();
  expect(resolveLanguage("xx")).toBeNull();
});

test.each([["german", "de"], ["Deutsch", "de"], ["آلمانی", "de"], ["pt-br", "pt-BR"]])("searching %s finds %s", async (query, locale) => {
  const onChange = jest.fn();
  await render(<LanguagePicker uiLocale="en" locales={["en", "de", "pt-BR", "fa"]} onChange={onChange} />);
  await fireEvent.press(screen.getByRole("combobox", { name: "Select language" }));
  expect(options()).toBe(4);
  await fireEvent.changeText(screen.getByRole("searchbox"), query);
  expect(options()).toBe(1);
  await fireEvent.press(screen.getByRole("option"));
  expect(onChange).toHaveBeenCalledWith(locale);
});

test("preferred languages come first and the picker speaks its uiLocale", async () => {
  await render(<LanguagePicker uiLocale="fa" locales={["en", "de", "fa"]} preferredLocales={["fa"]} defaultValue="de" open />);
  expect(screen.getAllByText(/^(انگلیسی|آلمانی|فارسی)$/).map((node) => node.props.children)[0]).toBe("فارسی");
  expect(screen.getByRole("searchbox", { name: "جست‌وجوی زبان" })).toBeTruthy();
});

test("a label shows an unknown tag as it is", async () => {
  await render(<><LanguageLabel locale="ja" showNative /><LanguageLabel locale="tlh" /></>);
  expect(screen.getByText("Japanese")).toBeTruthy();
  expect(screen.getByText("日本語")).toBeTruthy();
  expect(screen.getByText("tlh")).toBeTruthy();
});
