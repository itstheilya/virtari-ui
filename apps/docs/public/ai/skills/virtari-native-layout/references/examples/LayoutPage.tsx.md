# Original documentation page

Source ID: `native/apps/example/src/pages/LayoutPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import type { ReactNode } from "react";
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Center, Cluster, Col, Container, Grid, Main, Row, Section, Sidebar, Stack } from "@virtari-packages/native-layout";
import { Heading, Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

function Box({ children, tall }: { children: ReactNode; tall?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flexGrow: 1, minHeight: tall ? theme.size["3xl"] : theme.size.md, justifyContent: "center", alignItems: "center", padding: theme.space[2], borderRadius: theme.radius.sm, backgroundColor: theme.color.primaryBg }}>
      <Text size="1" weight="medium" tone="primary">{children}</Text>
    </View>
  );
}

function Tile({ title, children, style }: { title: string; children: string; style?: object }) {
  const theme = useTheme();
  return (
    <Surface radius={theme.radius.card} style={[{ padding: theme.spacing.slotGap, gap: theme.spacing.labelGap }, style]}>
      <Text size="2" weight="semibold">{title}</Text>
      <Text size="1" tone="muted">{children}</Text>
    </Surface>
  );
}

export function LayoutPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Row and Col" description="Twelve columns. Spans change with the window width.">
        <Row gap="sm">
          <Col span={12} spanMd={6}><Box>12, then 6</Box></Col>
          <Col span={6} spanMd={3}><Box>6, then 3</Box></Col>
          <Col span={6} spanMd={3}><Box>6, then 3</Box></Col>
          <Col span={4}><Box>4</Box></Col>
          <Col span={8}><Box>8</Box></Col>
          <Col start={4} span={6}><Box>starts at 4</Box></Col>
          <Col start={1} span={3} order={-1}><Box>order -1</Box></Col>
        </Row>
      </Demo>
      <Demo title="Row, container" description="The same spans, read from the row's own width. In a side column of a tablet it stacks while the window is wide.">
        <Row gap="sm" cols={12}>
          <Col span={12} spanMd={4}>
            <Row container gap="sm"><Col span={12} spanSm={6}><Box>narrow column</Box></Col><Col span={12} spanSm={6}><Box>stacks</Box></Col></Row>
          </Col>
          <Col span={12} spanMd={8}>
            <Row container gap="sm"><Col span={12} spanSm={6}><Box>wide column</Box></Col><Col span={12} spanSm={6}><Box>side by side from 640</Box></Col></Row>
          </Col>
        </Row>
      </Demo>
      <Demo title="Row, flex" description="Content sets the widths. The middle column takes what is left.">
        <Row mode="flex" gap="sm" align="center">
          <Col><Box>Fixed</Box></Col>
          <Col grow={1} basis={0}><Box>Grows</Box></Col>
          <Col><Box>Fixed</Box></Col>
        </Row>
      </Demo>
      <Demo title="Grid" description="As many equal columns as fit, equal in height.">
        <Grid minItemWidth={150} gap="sm">
          <Tile title="Revenue">Up 12% since last week</Tile>
          <Tile title="Orders">248 orders, 9 of them waiting for a shipping label</Tile>
          <Tile title="Returns">3 open</Tile>
        </Grid>
      </Demo>
      <Demo title="Stack and Cluster">
        <Stack gap="sm">
          <Box>One</Box>
          <Box>Two</Box>
          <Cluster gap="sm" justify="between">
            <Button size="sm" variant="soft">Edit</Button>
            <Cluster gap="sm">
              <Button size="sm" variant="ghost">Cancel</Button>
              <Button size="sm">Save</Button>
            </Cluster>
          </Cluster>
        </Stack>
      </Demo>
      <Demo title="Sidebar" description="Side by side while the content keeps 55% of the width, stacked below that.">
        <Sidebar sideWidth={96} contentMin="55%" gap="sm"><Box tall>Side</Box><Box tall>Content</Box></Sidebar>
        <Sidebar sideWidth={96} contentMin="55%" gap="sm" side="end"><Box tall>Side</Box><Box tall>Content</Box></Sidebar>
        <Sidebar gap="sm"><Box>Side, too wide here</Box><Box>Content</Box></Sidebar>
      </Demo>
      <Demo title="Container and Center">
        <Container width="xs" gutter="none"><Box>Container, at most 320</Box></Container>
        <Center maxWidth="sm" gutter="none" intrinsic>
          <Text align="center" tone="muted">A short reading column in the middle of the screen, with a button at its own width.</Text>
          <Button variant="soft" size="sm" style={{ marginTop: theme.space[3] }}>Read more</Button>
        </Center>
      </Demo>
      <Demo title="Section" description="A band with its own padding, gutter and background.">
        <Main gap="none" style={{ borderRadius: theme.radius.card, overflow: "hidden" }}>
          <Section padding="sm" gutter="sm" gap="sm" background="muted">
            <Heading level={4}>Plans</Heading>
            <Text tone="muted">Muted band with content inside a container.</Text>
          </Section>
          <Section padding="sm" gutter="sm" gap="sm" background="emphasis">
            <Heading level={4}>Ready to start?</Heading>
            <Text tone="muted">Everything inside flips to the opposite scheme.</Text>
            <Cluster gap="sm"><Button size="sm">Create account</Button><Button size="sm" variant="outline">Contact us</Button></Cluster>
          </Section>
        </Main>
      </Demo>
    </>
  );
}

```
