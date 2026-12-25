import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@virtari-packages/react-button";
import { CodeBlock, InlineCode } from "@virtari-packages/react-code";
import { Stack } from "@virtari-packages/react-layout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@virtari-packages/react-table";
import { Heading, Text } from "@virtari-packages/react-text";
import type { NativeDoc } from "../site/platform";
import { useSite } from "../site/useSite";
import { DOC_PATHS } from "./navigation";
import { Row, Section } from "./Section";

/** Words between backticks in the source comments are code. */
const withCode = (text: string): ReactNode => text.split("`").map((part, index) => index % 2 ? <InlineCode key={index}>{part}</InlineCode> : part);

function List({ items }: { items: string[] }) {
  return <ul className="docs-prose docs-native-list" dir="ltr">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function PropsTable({ component }: { component: NativeDoc["components"][number] }) {
  const { say } = useSite();
  return (
    <Stack gap="sm">
      <Heading level={3} size="4" dir="ltr">{component.name}</Heading>
      {component.description && <Text as="p" tone="muted" dir="ltr">{withCode(component.description)}</Text>}
      {component.props.length > 0 && (
        <Table size="sm" headerCase="sentence" dir="ltr" aria-label={`${component.name} props`}>
          <TableHeader>
            <TableRow><TableHead>{say("Prop", "پراپ")}</TableHead><TableHead>{say("Type", "نوع")}</TableHead><TableHead>{say("Default", "پیش‌فرض")}</TableHead><TableHead>{say("What it does", "کارش")}</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {component.props.map(prop => (
              <TableRow key={prop.name}>
                <TableCell className="docs-native-name"><InlineCode>{prop.name}</InlineCode>{prop.required && <Text as="span" size="1" tone="muted"> {say("required", "لازم")}</Text>}</TableCell>
                <TableCell wrap className="docs-native-type"><code>{prop.type}</code></TableCell>
                <TableCell className="docs-native-default">{prop.default === null ? "" : <InlineCode>{prop.default}</InlineCode>}</TableCell>
                <TableCell wrap className="docs-native-note">{withCode(prop.description)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {component.inherits.length > 0 && <Text as="p" size="2" tone="muted">{say("Also takes the props of ", "پراپ‌های این‌ها را هم می‌گیرد: ")}<bdi dir="ltr">{component.inherits.map((name, index) => <span key={name}>{index > 0 && ", "}<InlineCode>{name}</InlineCode></span>)}</bdi></Text>}
    </Stack>
  );
}

/** The React Native side of a component page. All of it comes from the native packages and their example app. */
export function NativeReference({ doc }: { doc: NativeDoc }) {
  const { say, href } = useSite();
  const { t } = useTranslation();
  const related = doc.related.filter(id => DOC_PATHS.includes(id));
  return (
    <>
      {doc.examples.map((example, index) => (
        <Section key={index} title={example.title} description={example.description ?? undefined}>
          <CodeBlock renderer="static" language="tsx" code={example.code} className="docs-native-code" />
        </Section>
      ))}
      {doc.components.length > 0 && (
        <Section title={say("Props", "پراپ‌ها")}>
          <CodeBlock renderer="static" language="tsx" wrap code={`import { ${doc.components.map(component => component.name).join(", ")} } from "${doc.importPath}";`} />
          {doc.components.map(component => <PropsTable key={component.name} component={component} />)}
        </Section>
      )}
      {doc.functions.length > 0 && (
        <Section title={say("Hooks and functions", "هوک‌ها و تابع‌ها")}>
          <CodeBlock renderer="static" language="tsx" code={doc.functions.join("\n\n")} className="docs-native-code" />
        </Section>
      )}
      <Section title={say("Good to know", "نکته‌ها")}><List items={doc.guidance} /></Section>
      <Section title={say("Mistakes to avoid", "اشتباه‌های رایج")}><List items={doc.pitfalls} /></Section>
      {related.length > 0 && (
        <Section title={say("Works with", "همراه با")}>
          <Row>{related.map(id => <Button key={id} asChild variant="soft" color="contrast"><a href={href(id)}>{t(`nav:${id}`)}</a></Button>)}</Row>
        </Section>
      )}
    </>
  );
}
