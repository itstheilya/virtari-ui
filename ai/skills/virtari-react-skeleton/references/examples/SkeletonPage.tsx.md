# Original documentation page

Source ID: `apps/docs/src/pages/SkeletonPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { CodeBlock as VirtariCodeBlock } from "@virtari-packages/react-code";
import { Skeleton, SkeletonGroup } from "@virtari-packages/react-skeleton";
import { Section, Row } from "../components";

export function SkeletonPage() {
  return (
    <>
      <Section title="Shapes" description="Rectangle, circle, and text-line skeletons.">
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--vds-space-3)", maxInlineSize: "24rem" }}>
          <Skeleton style={{ height: "1rem", width: "100%" }} />
          <Skeleton style={{ height: "1rem", width: "75%" }} />
          <Skeleton style={{ height: "1rem", width: "50%" }} />
          <Skeleton style={{ height: "3rem", width: "3rem", borderRadius: "50%" }} />
        </div>
      </Section>

      <Section title="Wave" description="Put the skeletons of one region in a SkeletonGroup and a single light passes over all of them, in the reading direction. With animations off, or reduced motion, the group only breathes.">
        <SkeletonGroup style={{ display: "grid", gap: "var(--vds-space-4)", maxInlineSize: "28rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--vds-space-3)" }}>
            <Skeleton circle width={48} height={48} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, display: "grid", gap: "var(--vds-space-2)" }}>
              <Skeleton width="60%" height={14} />
              <Skeleton width="40%" height={14} />
            </div>
          </div>
          <Skeleton height={160} style={{ borderRadius: "var(--vds-radius-card)" }} />
          <Skeleton width="80%" height={14} />
        </SkeletonGroup>
      </Section>

      <Section title="Card Layout" description="A skeleton placeholder mimicking a card with avatar and text.">
        <div style={{ display: "flex", gap: "var(--vds-space-3)", maxInlineSize: "24rem", padding: "var(--vds-space-4)", borderRadius: "var(--vds-radius-card)", border: "1px solid var(--vds-color-border)" }}>
          <Skeleton style={{ height: "2.5rem", width: "2.5rem", borderRadius: "50%", flexShrink: 0 }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--vds-space-2)" }}>
            <Skeleton style={{ height: "1rem", width: "60%" }} />
            <Skeleton style={{ height: "0.75rem", width: "100%" }} />
            <Skeleton style={{ height: "0.75rem", width: "80%" }} />
          </div>
        </div>
      </Section>

      <Section title="Usage">
        <VirtariCodeBlock renderer="static" language="tsx" code={`import { Skeleton, SkeletonGroup } from "@virtari-packages/react-skeleton";

// A region that loads as one: one wave of light over all of it
<SkeletonGroup>
  <Skeleton circle width={48} height={48} />
  <Skeleton width="60%" height={14} />
</SkeletonGroup>

// One skeleton that stands alone
<Skeleton animation="wave" width="75%" height={16} />

// Text line
<Skeleton style={{ height: "1rem", width: "75%" }} />

// Circle (avatar)
<Skeleton style={{ height: 40, width: 40, borderRadius: "50%" }} />

// Rectangle (image placeholder)
<Skeleton style={{ height: 200, width: "100%" }} />`} />
      </Section>
    </>
  );
}

```
