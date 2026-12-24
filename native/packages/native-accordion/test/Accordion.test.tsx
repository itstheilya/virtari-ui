import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, FAQAccordion } from "../src";

const items = ["one", "two"].map((name) => (
  <AccordionItem key={name} value={name}><AccordionTrigger>{name}</AccordionTrigger><AccordionContent>{`${name} answer`}</AccordionContent></AccordionItem>
));
const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));

test("single keeps one open, and only closes it when collapsible", async () => {
  const { rerender } = await render(<Accordion type="single">{items}</Accordion>);
  await press("one");
  expect(screen.getByText("one answer")).toBeTruthy();
  await press("one");
  expect(screen.getByRole("button", { name: "one", expanded: true })).toBeTruthy();
  await press("two");
  expect(screen.getByRole("button", { name: "one", expanded: false })).toBeTruthy();
  expect(screen.getByText("two answer")).toBeTruthy();
  await rerender(<Accordion type="single" collapsible>{items}</Accordion>);
  await press("two");
  expect(screen.getByRole("button", { name: "two", expanded: false })).toBeTruthy();
});

test("multiple reports the list of open items", async () => {
  const onValueChange = jest.fn();
  await render(<Accordion type="multiple" defaultValue={["one"]} onValueChange={onValueChange}>{items}</Accordion>);
  await press("two");
  expect(onValueChange).toHaveBeenLastCalledWith(["one", "two"]);
  await press("one");
  expect(onValueChange).toHaveBeenLastCalledWith(["two"]);
});

test("a controlled group waits for its owner", async () => {
  await render(<Accordion type="single" value="one">{items}</Accordion>);
  await press("two");
  expect(screen.queryByText("two answer")).toBeNull();
});

test("a disabled group does not open", async () => {
  await render(<Accordion type="multiple" disabled>{items}</Accordion>);
  await press("one");
  expect(screen.queryByText("one answer")).toBeNull();
});

test("FAQAccordion opens the first default when only one may be open", async () => {
  await render(<FAQAccordion allowMultiple={false} defaultOpen={["b"]} items={[{ id: "a", question: "A?", answer: "Yes" }, { id: "b", question: "B?", answer: "No" }]} />);
  expect(screen.getByText("No")).toBeTruthy();
  await press("A?");
  expect(screen.getByRole("button", { name: "B?", expanded: false })).toBeTruthy();
});
