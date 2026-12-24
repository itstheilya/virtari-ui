import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionMultipleProps } from "./Accordion";

export interface FAQItem {
  id: string;
  question: string;
  answer: ReactNode;
}

export interface FAQAccordionProps extends Omit<AccordionMultipleProps, "type" | "value" | "defaultValue" | "onValueChange" | "children"> {
  items: FAQItem[];
  /** Ids that start open. */
  defaultOpen?: string[];
  /** Several answers may be open, so they can be compared. Default true. */
  allowMultiple?: boolean;
}

/** Questions and answers from a list. */
export function FAQAccordion({ items, defaultOpen = [], allowMultiple = true, variant = "contained", iconType = "plus-minus", ...props }: FAQAccordionProps) {
  const rows = items.map(({ id, question, answer }) => (
    <AccordionItem key={id} value={id}>
      <AccordionTrigger>{question}</AccordionTrigger>
      <AccordionContent>{answer}</AccordionContent>
    </AccordionItem>
  ));
  return allowMultiple
    ? <Accordion {...props} type="multiple" defaultValue={defaultOpen} variant={variant} iconType={iconType}>{rows}</Accordion>
    : <Accordion {...props} type="single" collapsible defaultValue={defaultOpen[0]} variant={variant} iconType={iconType}>{rows}</Accordion>;
}
