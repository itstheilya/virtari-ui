import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Dimensions, Pressable, StyleSheet, Text } from "react-native";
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

test("in a low window the bar is lower, and it keeps clear of a notch at the side", async () => {
  const insets = jest.spyOn(jest.requireMock<typeof import("react-native-safe-area-context")>("react-native-safe-area-context"), "useSafeAreaInsets");
  const height = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).minHeight;
  const bars = () => <Header><HeaderMain testID="main"><Text>Back</Text></HeaderMain><HeaderBottom testID="set" height="lg"><Text>Filters</Text></HeaderBottom></Header>;
  insets.mockReturnValue({ top: 0, bottom: 0, left: 0, right: 0 });
  const view = await render(bars());
  expect(height("main")).toBe(56);
  const before = Dimensions.get("window");
  insets.mockReturnValue({ top: 0, bottom: 21, left: 47, right: 47 });
  await act(async () => Dimensions.set({ window: { ...before, width: 844, height: 390 } }));
  await view.rerender(bars());
  expect(height("main")).toBe(48);
  expect(height("set")).toBe(64);
  expect(StyleSheet.flatten(screen.getByTestId("main").parent!.parent!.parent!.props.style)).toMatchObject({ paddingLeft: 47, paddingRight: 47 });
  await act(async () => Dimensions.set({ window: before }));
  insets.mockRestore();
});
