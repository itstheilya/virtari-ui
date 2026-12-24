# Original documentation page

Source ID: `native/apps/example/src/pages/AccordionPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import IconCreditCard from "@tabler/icons-react-native/IconCreditCard";
import { View } from "react-native";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, FAQAccordion, type AccordionColor, type AccordionIconType, type AccordionSize, type AccordionVariant } from "@virtari-packages/native-accordion";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const VARIANTS: AccordionVariant[] = ["plain", "bordered", "separated", "filled", "ghost", "contained"];
const SIZES: AccordionSize[] = ["sm", "md", "lg"];
const COLORS: AccordionColor[] = ["primary", "accent", "success", "danger", "warning"];
const ICONS: AccordionIconType[] = ["chevron", "plus-minus", "arrow", "caret", "none"];

const rows = (
  [["shipping", "When does my order ship?", "Orders placed before two leave the same day."], ["returns", "Can I return it?", "Yes, within 30 days and at no cost."]] as const
).map(([id, title, body]) => (
  <AccordionItem key={id} value={id}><AccordionTrigger>{title}</AccordionTrigger><AccordionContent>{body}</AccordionContent></AccordionItem>
));

export function AccordionPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="FAQ">
        <FAQAccordion
          defaultOpen={["plan"]}
          items={[
            { id: "plan", question: "Can I change my plan later?", answer: "Any time. The new price counts from the next invoice, and what you have already paid is credited." },
            { id: "seats", question: "How are seats counted?", answer: "A seat is a person who signed in during the month." },
            { id: "data", question: "Where is my data kept, and can I choose the region myself?", answer: "In Frankfurt by default. Enterprise plans can pick another region." },
          ]}
        />
      </Demo>
      {VARIANTS.map((variant) => (
        <Demo key={variant} title={`Variant: ${variant}`}>
          <Accordion type="single" collapsible defaultValue="shipping" variant={variant}>{rows}</Accordion>
        </Demo>
      ))}
      <Demo title="Sizes">
        {SIZES.map((size) => <Accordion key={size} type="single" collapsible variant="bordered" size={size} defaultValue="returns">{rows}</Accordion>)}
      </Demo>
      <Demo title="Indicators and colors">
        <Accordion type="multiple" variant="separated" defaultValue={["accent"]}>
          {COLORS.map((color, index) => (
            <AccordionItem key={color} value={color} color={color}>
              <AccordionTrigger iconType={ICONS[index]} iconPosition={index % 2 ? "start" : "end"}>{`${color}, ${ICONS[index]}`}</AccordionTrigger>
              <AccordionContent>The open row takes the color on its border and its indicator.</AccordionContent>
            </AccordionItem>
          ))}
          <AccordionItem value="off" disabled><AccordionTrigger>Disabled</AccordionTrigger><AccordionContent>Hidden</AccordionContent></AccordionItem>
        </Accordion>
      </Demo>
      <Demo title="Rich content">
        <Accordion type="single" collapsible variant="contained" defaultValue="card">
          <AccordionItem value="card">
            <AccordionTrigger>
              <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.clusterGap }}>
                <Icon icon={IconCreditCard} size="md" />
                <View style={{ flex: 1 }}>
                  <Text size="2" weight="medium">Payment method</Text>
                  <Text size="1" tone="muted">Visa ending in 4242</Text>
                </View>
              </View>
            </AccordionTrigger>
            <AccordionContent style={{ gap: theme.spacing.stackGap }}>
              <Text size="2" tone="muted">The next payment of 24 euros is on 1 February.</Text>
              <Button size="sm" variant="soft" style={{ alignSelf: "flex-start" }}>Change card</Button>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </Demo>
    </>
  );
}

```
