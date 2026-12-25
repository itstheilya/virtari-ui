import { Stack } from "@virtari-packages/native-layout";
import { Heading, Text, type HeadingLevel } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const LEVELS: HeadingLevel[] = [1, 2, 3, 4, 5, 6];

export function HeadingPage() {
  return (
    <>
      <Demo title="Levels" description="The level is what a screen reader announces. It also sets the size.">
        <Stack gap="sm">{LEVELS.map((level) => <Heading key={level} level={level}>{`Level ${level}`}</Heading>)}</Stack>
      </Demo>
      <Demo title="Size apart from level" description="Set size to change only the look, so the levels of a screen stay in order.">
        <Stack gap="xs">
          <Heading level={2} size="3">Billing</Heading>
          <Text tone="muted">Your plan renews on 1 March.</Text>
        </Stack>
      </Demo>
      <Demo title="Long titles">
        <Stack gap="sm">
          <Heading level={3}>A long title wraps onto a second line with tight leading</Heading>
          <Heading level={3} truncate>A long title in a header stays on one line and ends in an ellipsis</Heading>
        </Stack>
      </Demo>
    </>
  );
}
