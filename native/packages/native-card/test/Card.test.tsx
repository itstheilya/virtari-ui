import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../src";

const style = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);

test("a pressable card is one button", async () => {
  const onPress = jest.fn();
  await render(<Card onPress={onPress} accessibilityLabel="Open report"><CardHeader><CardTitle>Report</CardTitle></CardHeader></Card>);
  await fireEvent.press(screen.getByRole("button", { name: "Open report" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a plain card is not a button and its title is a heading", async () => {
  await render(<Card><CardHeader><CardTitle>Report</CardTitle><CardDescription>May</CardDescription></CardHeader></Card>);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("header", { name: "Report" })).toBeTruthy();
});

test("a card inside a card takes a smaller, concentric radius", async () => {
  await render(<Card testID="outer" size="sm"><Card testID="inner" size="sm"><Card testID="deep">x</Card></Card></Card>);
  expect(style("outer").borderRadius).toBe(20);
  expect(style("inner").borderRadius).toBe(8);
  expect(style("deep").borderRadius).toBe(4);
});

test("only the outer sections carry the card's outer padding", async () => {
  await render(<Card><CardHeader testID="head">a</CardHeader><><CardContent testID="body">b</CardContent></><CardFooter testID="foot">c</CardFooter></Card>);
  expect([style("head").paddingTop, style("head").paddingBottom]).toEqual([16, 0]);
  expect([style("body").paddingTop, style("body").paddingBottom]).toEqual([12, 0]);
  expect([style("foot").paddingTop, style("foot").paddingBottom]).toEqual([12, 16]);
});

test("title and description stop at a reading width, unless they are centred or given a width", async () => {
  await render(
    <Card><CardHeader>
      <CardTitle testID="title">Report</CardTitle>
      <CardDescription testID="words">May</CardDescription>
      <CardDescription testID="centred" align="center">May</CardDescription>
      <CardDescription testID="own" style={{ maxWidth: 900 }}>May</CardDescription>
    </CardHeader></Card>,
  );
  expect(style("title").maxWidth).toBe(630);
  expect(style("words").maxWidth).toBe(630);
  expect(style("centred").maxWidth).toBeUndefined();
  expect(style("own").maxWidth).toBe(900);
});
