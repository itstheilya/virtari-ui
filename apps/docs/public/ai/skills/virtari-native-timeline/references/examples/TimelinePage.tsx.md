# Original documentation page

Source ID: `native/apps/example/src/pages/TimelinePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import IconPackage from "@tabler/icons-react-native/IconPackage";
import IconTruck from "@tabler/icons-react-native/IconTruck";
import { Icon } from "@virtari-packages/native-icons";
import {
  Timeline, TimelineBadge, TimelineCard, TimelineConnector, TimelineContent, TimelineDescription, TimelineIndicator, TimelineItem, TimelineMeta,
  TimelineOppositeContent, TimelineTime, TimelineTitle, type TimelineEffect, type TimelineItemStatus, type TimelineProps,
} from "@virtari-packages/native-timeline";
import { Demo } from "../Demo";

const EFFECTS: TimelineEffect[] = ["pulse", "ping", "spotlight", "glow"];
const STATUSES: TimelineItemStatus[] = ["complete", "active", "pending", "warning", "error"];

const Steps = (props: TimelineProps) => (
  <Timeline {...props}>
    {([["Ordered", "complete"], ["Packed", "active"], ["Delivered", "pending"]] as const).map(([title, status]) => (
      <TimelineItem key={title} status={status}>
        <TimelineIndicator />
        <TimelineConnector />
        <TimelineContent><TimelineTitle>{title}</TimelineTitle><TimelineDescription>Tuesday, 09:40</TimelineDescription></TimelineContent>
      </TimelineItem>
    ))}
  </Timeline>
);

export function TimelinePage() {
  return (
    <>
      <Demo title="Order">
        <Timeline>
          <TimelineItem status="complete">
            <TimelineIndicator><Icon icon={IconPackage} /></TimelineIndicator>
            <TimelineConnector />
            <TimelineContent>
              <TimelineTitle>Packed</TimelineTitle>
              <TimelineDescription>Two boxes, checked by Mira.</TimelineDescription>
              <TimelineTime>Today, 09:40</TimelineTime>
            </TimelineContent>
          </TimelineItem>
          <TimelineItem status="active" effect="pulse">
            <TimelineIndicator><Icon icon={IconTruck} /></TimelineIndicator>
            <TimelineConnector />
            <TimelineContent>
              <TimelineCard>
                <TimelineTitle>On the way</TimelineTitle>
                <TimelineDescription>The driver is three stops away and will ring the bell.</TimelineDescription>
                <TimelineMeta><TimelineBadge>Live</TimelineBadge>Arrives by 14:00</TimelineMeta>
              </TimelineCard>
            </TimelineContent>
          </TimelineItem>
          <TimelineItem status="pending">
            <TimelineIndicator>3</TimelineIndicator>
            <TimelineContent><TimelineTitle>Delivered</TimelineTitle><TimelineDescription>Signature needed.</TimelineDescription></TimelineContent>
          </TimelineItem>
        </Timeline>
      </Demo>
      <Demo title="Horizontal"><Steps orientation="horizontal" /><Steps orientation="horizontal" line="dashed" connector="touch" size="sm" /></Demo>
      <Demo title="Status">
        <Timeline density="compact">
          {STATUSES.map((status) => (
            <TimelineItem key={status} status={status}><TimelineIndicator /><TimelineConnector /><TimelineContent><TimelineTitle>{status}</TimelineTitle></TimelineContent></TimelineItem>
          ))}
        </Timeline>
      </Demo>
      <Demo title="Card, touching line"><Steps variant="card" connector="touch" /></Demo>
      <Demo title="Dashed, small and compact"><Steps line="dashed" size="sm" variant="compact" /></Demo>
      <Demo title="Large and minimal"><Steps size="lg" variant="minimal" /></Demo>
      <Demo title="Opposite content" description="Beside the line on a tablet, above the content on a phone.">
        <Timeline align="alternate">
          {["2024", "2025", "2026"].map((year) => (
            <TimelineItem key={year} tone="accent">
              <TimelineOppositeContent>{year}</TimelineOppositeContent>
              <TimelineIndicator />
              <TimelineConnector />
              <TimelineContent><TimelineTitle>{`Release ${year}`}</TimelineTitle><TimelineDescription>What changed that year.</TimelineDescription></TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Demo>
      <Demo title="Effects and pressable items">
        <Timeline>
          {EFFECTS.map((effect) => (
            <TimelineItem key={effect} status="active" effect={effect} onPress={() => {}}>
              <TimelineIndicator /><TimelineConnector /><TimelineContent><TimelineTitle>{effect}</TimelineTitle><TimelineDescription>Plays for five seconds.</TimelineDescription></TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      </Demo>
    </>
  );
}

```
