import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionProps } from "../src";

const group = (variant: AccordionProps["variant"]) => (
  <Accordion type="single" variant={variant}>
    <AccordionItem value="a"><AccordionTrigger>One</AccordionTrigger><AccordionContent>First</AccordionContent></AccordionItem>
    <AccordionItem value="b"><AccordionTrigger>Two</AccordionTrigger><AccordionContent>Second</AccordionContent></AccordionItem>
  </Accordion>
);

test.each([["bordered", 1], ["contained", 1], ["separated", 2], ["filled", 2], ["plain", 0], ["ghost", 0]] as const)("in liquid glass a %s accordion is %i sheets of glass", async (variant, sheets) => {
  await render(group(variant), glass);
  expect(screen.queryAllByTestId("glass-card")).toHaveLength(sheets);
});
