import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Center, Cluster, Col, Container, Grid, Main, Row, Section, Sidebar, Stack } from "../src";
import { fitTracks, placeItems } from "../src/placement";

const styleOf = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);
const cellOf = (id: string) => StyleSheet.flatten(screen.getByTestId(id).parent!.props.style);

/* The test window is 750 points wide: past sm (640), before md (768). */
test("a column takes the span of the widest breakpoint that is set", async () => {
  await render(
    <Row>
      <Col testID="a" span={12} spanSm={6} spanMd={3} />
      <Col testID="b" span="full" />
      <Col testID="c" span={4} spanLg={2} />
      <View testID="plain" />
    </Row>,
  );
  expect(cellOf("a").width).toBe("50%");
  expect(cellOf("b").width).toBe("100%");
  expect(cellOf("c").width).toBe("33.3333%");
  expect(cellOf("plain").width).toBe("8.3333%");
});

test("items are placed in reading order, and start leaves empty columns", () => {
  expect(placeItems([{ span: 6, start: 4 }, { span: 6 }], 12)).toEqual([{ span: 6, before: 3, after: 3 }, { span: 6, before: 0, after: 0 }]);
  expect(placeItems([{ span: 2 }, { span: 3, start: 1 }], 12)).toEqual([{ span: 2, before: 0, after: 10 }, { span: 3, before: 0, after: 0 }]);
  expect(placeItems([{ span: Infinity }, { span: 8, start: 9 }], 12)).toEqual([{ span: 12, before: 0, after: 0 }, { span: 4, before: 8, after: 0 }]);
});

test("auto-fit draws as many columns as fit and never an empty one", () => {
  expect(fitTracks(342, 160, 16, 9)).toBe(2);
  expect(fitTracks(1000, 160, 16, 3)).toBe(3);
  expect(fitTracks(100, 160, 16, 3)).toBe(1);
});

test("order moves a column, and its state stays when the layout changes", async () => {
  function Example() {
    const [first, setFirst] = useState(false);
    return (
      <>
        <Text onPress={() => setFirst(true)}>Move</Text>
        <Row cols={2}>
          <Col testID="one"><Text>One</Text></Col>
          <Col testID="two" order={first ? -1 : 0} span={first ? "full" : 1}><TextInput accessibilityLabel="Name" /></Col>
        </Row>
      </>
    );
  }
  await render(<Example />);
  const before = screen.getByLabelText("Name");
  await fireEvent.press(screen.getByText("Move"));
  expect(cellOf("two").width).toBe("100%");
  expect(screen.getByLabelText("Name")).toBe(before);
});

test("loose words are drawn as text in every primitive", async () => {
  await render(
    <Main><Section background="emphasis">section</Section><Container>container</Container><Stack>{"count "}{3}</Stack><Cluster>cluster</Cluster>
      <Grid>grid</Grid><Center>center</Center><Row mode="flex"><Col>col</Col></Row><Sidebar><Text>side</Text>content</Sidebar></Main>,
  );
  for (const words of ["section", "container", "count 3", "cluster", "grid", "center", "col", "side", "content"]) expect(screen.getByText(words)).toBeTruthy();
});

test("Section and Main keep the web defaults", async () => {
  await render(<><Section testID="section" /><Main testID="main" /></>);
  expect(styleOf("section").paddingVertical).toBe(64);
  expect(styleOf("main").paddingVertical).toBe(0);
  expect(screen.getByTestId("main").props.nativeID).toBe("main");
});

test("a container row takes its spans from its own width, and guesses it before it is measured", async () => {
  await render(
    <Row cols={2}>
      <Col span={1}>
        <Row container testID="inner"><Col testID="narrow" span={12} spanSm={6} /></Row>
      </Col>
      <Container maxInlineSize={700} gutter="none"><Row container><Col testID="bounded" span={12} spanSm={6} /></Row></Container>
    </Row>,
  );
  // Half of a 750 point window, less the gap, is under 640. The window alone would give 50%.
  expect(cellOf("narrow").width).toBe("100%");
  expect(cellOf("bounded").width).toBe("100%");
  // The measured box includes half a gap on each side.
  await fireEvent(screen.getByTestId("narrow").parent!.parent!, "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 700 + 16, height: 40 } } });
  expect(cellOf("narrow").width).toBe("50%");
});
