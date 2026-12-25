import { useState } from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import {
  ErrorBoundary, ErrorPage, ErrorPageActions, ErrorPageArt, ErrorPageCode, ErrorPageDescription, ErrorPageDetails, ErrorPageMedia, ErrorPageTitle, type ErrorPageKind,
} from "../src";

test.each(["screen", "region"] as const)("%s reads code, title, words and actions, not the picture", async (fill) => {
  await render(
    <ErrorPage fill={fill}>
      <ErrorPageMedia><Text>picture</Text></ErrorPageMedia>
      <ErrorPageCode>Error 404</ErrorPageCode>
      <ErrorPageTitle>Not here</ErrorPageTitle>
      <ErrorPageDescription>The link may be old.</ErrorPageDescription>
      <ErrorPageActions><Text>Home</Text></ErrorPageActions>
    </ErrorPage>,
  );
  expect(screen.getByRole("header", { name: "Not here" })).toBeTruthy();
  for (const words of ["Error 404", "The link may be old.", "Home"]) expect(screen.getByText(words)).toBeTruthy();
  expect(screen.queryByText("picture")).toBeNull();
});

test.each(["crash", "not-found", "offline", "forbidden", "maintenance"] as ErrorPageKind[])("draws %s", async (kind) => {
  await render(<ErrorPageArt kind={kind} testID="art" />);
  expect(screen.getByTestId("art")).toBeTruthy();
});

test("details are closed until asked for", async () => {
  await render(<ErrorPage footer={<ErrorPageDetails summary="Details"><Text>trace</Text></ErrorPageDetails>} />);
  expect(screen.queryByText("trace")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Details" }));
  expect(screen.getByText("trace")).toBeTruthy();
});

describe("ErrorBoundary", () => {
  let log: jest.SpyInstance;
  beforeEach(() => { log = jest.spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => log.mockRestore());
  const Fragile = ({ broken }: { broken: boolean }) => { if (broken) throw new Error("broke"); return <Text>fine</Text>; };

  test("shows the fallback, reports once and recovers on reset", async () => {
    const onError = jest.fn();
    function App() {
      const [broken, setBroken] = useState(true);
      return (
        <ErrorBoundary onError={onError} onReset={() => setBroken(false)} fallback={({ error, reset }) => <Text onPress={reset}>{(error as Error).message}</Text>}>
          <Fragile broken={broken} />
        </ErrorBoundary>
      );
    }
    await render(<App />);
    expect(onError).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText("broke"));
    expect(screen.getByText("fine")).toBeTruthy();
  });

  test("a new reset key clears the error, and one that breaks again stays", async () => {
    const view = (route: string, broken: boolean) => <ErrorBoundary resetKeys={[route]} fallback={<Text>sorry</Text>}><Fragile broken={broken} /></ErrorBoundary>;
    await render(view("a", true));
    await screen.rerender(view("a", false));
    expect(screen.getByText("sorry")).toBeTruthy();
    await screen.rerender(view("b", false));
    expect(screen.getByText("fine")).toBeTruthy();
    await screen.rerender(view("c", true));
    expect(screen.getByText("sorry")).toBeTruthy();
  });
});
