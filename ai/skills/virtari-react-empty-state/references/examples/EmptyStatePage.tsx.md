# Original documentation page

Source ID: `apps/docs/src/pages/EmptyStatePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { CodeBlock as VirtariCodeBlock, InlineCode } from "@virtari-packages/react-code";
import { useState } from "react";
import {
  EmptyState,
  EmptyStateIcon,
  EmptyStateTitle,
  EmptyStateDescription,
  EmptyStateActions,
} from "@virtari-packages/react-empty-state";
import "@virtari-packages/react-empty-state/styles";
import "@virtari-packages/react-empty-state/tokens";
import { Button } from "@virtari-packages/react-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@virtari-packages/react-table";
import { IconInbox, IconSearch } from "@virtari-packages/react-icons";
import { Section, Row } from "../components";

export function EmptyStatePage() {
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");

  return (
    <>
      <Section title="Default" description="Icon, title, description, and action slots.">
        <Row style={{ justifyContent: "center" }}>
          <EmptyState>
            <EmptyStateIcon><IconSearch size="100%" stroke={1.5} /></EmptyStateIcon>
            <EmptyStateTitle>No results found</EmptyStateTitle>
            <EmptyStateDescription>
              Try adjusting your search or filter to find what you're looking for.
            </EmptyStateDescription>
            <EmptyStateActions>
              <Button variant="outline" size="sm">Clear filters</Button>
              <Button size="sm">New item</Button>
            </EmptyStateActions>
          </EmptyState>
        </Row>
      </Section>

      <Section title="Sizes" description="sm, md (default), lg.">
        <Row style={{ justifyContent: "center", gap: "var(--vds-space-8)" }}>
          {(["sm", "md", "lg"] as const).map((s) => (
            <EmptyState key={s} size={s}>
              <EmptyStateIcon><IconSearch size="100%" stroke={1.5} /></EmptyStateIcon>
              <EmptyStateTitle>Size {s}</EmptyStateTitle>
              <EmptyStateDescription>Empty state at {s} size.</EmptyStateDescription>
            </EmptyState>
          ))}
        </Row>
      </Section>

      <Section title="Horizontal" description="Side-by-side layout for inline use.">
        <EmptyState orientation="horizontal" style={{ maxWidth: "32rem" }}>
          <EmptyStateIcon><IconInbox size="100%" stroke={1.5} /></EmptyStateIcon>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--vds-space-1)" }}>
            <EmptyStateTitle>Your inbox is empty</EmptyStateTitle>
            <EmptyStateDescription>Messages will appear here when someone contacts you.</EmptyStateDescription>
          </div>
        </EmptyState>
      </Section>

      <Section title="Without icon" description="Title and description only.">
        <Row style={{ justifyContent: "center" }}>
          <EmptyState>
            <EmptyStateTitle>No data available</EmptyStateTitle>
            <EmptyStateDescription>Add your first record to get started.</EmptyStateDescription>
            <EmptyStateActions>
              <Button size="sm">Add record</Button>
            </EmptyStateActions>
          </EmptyState>
        </Row>
      </Section>

      <Section title="Usage">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import {
  EmptyState,
  EmptyStateIcon,
  EmptyStateTitle,
  EmptyStateDescription,
  EmptyStateActions,
} from "@virtari-packages/react-empty-state";
import "@virtari-packages/react-empty-state/styles";

<EmptyState size="md" orientation="vertical">
  <EmptyStateIcon><IconSearch size="100%" stroke={1.5} /></EmptyStateIcon>
  <EmptyStateTitle>No results found</EmptyStateTitle>
  <EmptyStateDescription>
    Try adjusting your search or filter.
  </EmptyStateDescription>
  <EmptyStateActions>
    <Button variant="outline">Clear filters</Button>
    <Button>New item</Button>
  </EmptyStateActions>
</EmptyState>`} />
      </Section>

      <Section title="Props">
        <Table size="sm" headerCase="sentence">
          <TableHeader>
            <TableRow>
              <TableHead>Prop</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Default</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              ["size", '"sm" | "md" | "lg"', '"md"'],
              ["orientation", '"vertical" | "horizontal"', '"vertical"'],
            ].map(([prop, type, def]) => (
              <TableRow key={prop}>
                <TableCell><InlineCode>{prop}</InlineCode></TableCell>
                <TableCell><InlineCode>{type}</InlineCode></TableCell>
                <TableCell><InlineCode>{def}</InlineCode></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}

```
