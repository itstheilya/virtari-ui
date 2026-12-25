import { useState } from "react";
import { Dimensions } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { PhoneInput, countries, isValidPhone, toE164 } from "../src";
import { searchCountries } from "../src/countries";
import { afterEdit } from "../src/phone";

const input = () => screen.getByLabelText("Mobile");

test("formats while typing and reports E.164 once valid, from Persian digits too", async () => {
  const onChange = jest.fn(), onValidityChange = jest.fn();
  await render(<PhoneInput label="Mobile" defaultCountry="ir" onChange={onChange} onValidityChange={onValidityChange} />);
  await fireEvent.changeText(input(), "۰۹۱۲۱۲۳");
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ country: "ir", e164: null, isValid: false }));
  await fireEvent.changeText(input(), "۰۹۱۲۱۲۳۴۵۶۷");
  expect(onChange).toHaveBeenLastCalledWith({ country: "ir", national: "0912 123 4567", e164: "+989121234567", isValid: true });
  expect(onValidityChange.mock.calls).toEqual([[true]]);
});

test("a pasted international number picks its country and drops the calling code", async () => {
  await render(<PhoneInput label="Mobile" />);
  await fireEvent.changeText(input(), "+49 30 1234567");
  expect(input().props.value).toBe("030 1234567");
  expect(screen.getByRole("button", { name: "Mobile, Country: Germany, +49" })).toBeTruthy();
});

test("a country outside the allowed list is never accepted", async () => {
  const onChange = jest.fn();
  await render(<PhoneInput label="Mobile" allowedCountries={["se", "no"]} onChange={onChange} />);
  await fireEvent.changeText(input(), "+14155552671");
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ country: "se", isValid: false, e164: null }));
});

test("stays editable when the app stores E.164 or the national number", async () => {
  function Form() {
    const [value, setValue] = useState("+14155552671");
    return <PhoneInput label="Mobile" value={value} onChange={(next) => setValue(next.e164 ?? next.national)} />;
  }
  await render(<Form />);
  expect(input().props.value).toBe("(415) 555-2671");
  await fireEvent.changeText(input(), "(415) 555-267");
  expect(input().props.value).toBe("(415) 555-267");
  await fireEvent.changeText(input(), "(415) 555-2672");
  expect(input().props.value).toBe("(415) 555-2672");
});

test("backspace gets past the marks that formatting adds", () => {
  expect(afterEdit("(415)", "(415")).toBe("(41");
  expect(afterEdit("(415) 5", "(415) ")).toBe("(415) ");
});

test("the sheet searches by name, code and script, and picks", async () => {
  await render(<PhoneInput label="Mobile" />);
  await fireEvent.press(screen.getByRole("button", { name: /Country: United States/ }));
  // A screen reader hears a named dialog and can close it with its escape gesture.
  const search = screen.getByLabelText("Search by country or code");
  let sheet = search.parent;
  while (sheet && sheet.props.role !== "dialog") sheet = sheet.parent;
  expect(sheet?.props).toMatchObject({ accessibilityLabel: "Country", onAccessibilityEscape: expect.any(Function) });
  await fireEvent.changeText(search, "zzz");
  expect(screen.getByText("No matching country")).toBeTruthy();
  await fireEvent.changeText(search, "german");
  await fireEvent.press(screen.getByRole("radio", { name: "Germany, +49" }));
  expect(screen.getByRole("button", { name: /Country: Germany/, hidden: true })).toBeTruthy();
  const first = (query: string) => searchCountries(countries, query)[0]?.code;
  expect([first("+98"), first("+1"), first("aland"), first("ايران"), first("deutsch"), first("ir")]).toEqual(["ir", "us", "ax", "ir", "de", "ir"]);
});

test("takes label, hint and disabled from its field", async () => {
  await render(<FieldContext.Provider value={{ label: "Mobile", description: "With area code", disabled: true }}><PhoneInput /></FieldContext.Provider>);
  expect(input().props).toMatchObject({ accessibilityHint: "With area code", editable: false });
  expect(screen.getByRole("button", { disabled: true })).toBeTruthy();
});

test("helpers", () => {
  expect(toE164("٠٩١٢١٢٣٤٥٦٧", "ir")).toBe("+989121234567");
  expect(isValidPhone("+1 415 555 2671")).toBe(true);
  expect(isValidPhone("12", "us")).toBe(false);
});

const setWindow = (width: number, height: number) => act(async () => { Dimensions.set({ window: { width, height, scale: 2, fontScale: 1 }, screen: { width, height, scale: 2, fontScale: 1 } }); });

test.each([[820, 1180], [844, 390]])("in a %i by %i window the country list keeps its title, close button and search through a turn", async (width, height) => {
  await setWindow(width, height);
  try {
    await render(<PhoneInput label="Mobile" />);
    await fireEvent.press(screen.getByRole("button", { name: /Country: United States/ }));
    expect(screen.getByRole("header", { name: "Country" })).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("Search by country or code"), "german");
    await setWindow(height, width);
    expect(screen.getByLabelText("Search by country or code").props.value).toBe("german");
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    await fireEvent.press(screen.getByRole("radio", { name: "Germany, +49" }));
    expect(screen.getByRole("button", { name: /Country: Germany/, hidden: true })).toBeTruthy();
  } finally {
    await setWindow(750, 1334);
  }
});
