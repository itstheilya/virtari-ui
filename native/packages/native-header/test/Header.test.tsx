import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated from "react-native-reanimated";
import { Header, HeaderBottom, HeaderCenter, HeaderEnd, HeaderLargeTitle, HeaderMain, HeaderStart, HeaderTitle, useHeaderScroll } from "../src";

const size = (height: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width: 390, height } } });

test("is a landmark with its content in reading order", async () => {
  await render(
    <Header accessibilityLabel="App"><HeaderMain center><HeaderStart><Text>Back</Text></HeaderStart><HeaderCenter><HeaderTitle>Orders</HeaderTitle></HeaderCenter><HeaderEnd><Text>Edit</Text></HeaderEnd></HeaderMain></Header>,
  );
  expect(screen.getByRole("header", { name: "Orders" })).toBeTruthy();
  expect(screen.getAllByText(/Back|Orders|Edit/).map((node) => node.props.children?.toString())).toEqual(["Back", "Orders", "Edit"]);
});

test("the bar title stays silent while the large title says the same", async () => {
  await render(<Header><HeaderMain><HeaderTitle>Orders</HeaderTitle></HeaderMain><HeaderLargeTitle testID="large">Orders</HeaderLargeTitle></Header>);
  let node = screen.getByTestId("large").parent!;
  while (!node.props.onLayout) node = node.parent!;
  await fireEvent(node, "layout", size(52));
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
  expect(screen.getAllByRole("header", { name: "Orders" })).toHaveLength(1);
});

test("the page is padded by the height of all rows", async () => {
  function Screen() {
    const scroll = useHeaderScroll();
    return (
      <>
        <Animated.ScrollView testID="page" {...scroll.scrollProps} />
        <Header scroll={scroll} safeArea={false} topOffset={10}>
          <HeaderMain testID="main" sticky="always"><Pressable accessibilityRole="button"><Text>Menu</Text></Pressable></HeaderMain>
          <HeaderBottom testID="bottom"><Text>Filters</Text></HeaderBottom>
        </Header>
      </>
    );
  }
  await render(<Screen />);
  await fireEvent(screen.getByTestId("main"), "layout", size(56));
  await fireEvent(screen.getByTestId("bottom"), "layout", size(48));
  expect(StyleSheet.flatten(screen.getByTestId("page").props.contentContainerStyle)).toMatchObject({ paddingTop: 114 });
});
