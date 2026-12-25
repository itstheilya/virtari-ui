import { useState } from "react";
import { View } from "react-native";
import { act, render as renderTree, screen } from "@testing-library/react-native";
import { ThemeScope, VirtariProvider, useGlassTheme, useTheme } from "../src";

let renders = 0;
const Consumer = () => { useTheme(); renders += 1; return <View testID="consumer" />; };
const tree = <Consumer />;
let rerender: () => void = () => {};

/* An app that re-renders its root, with the props written in place as the README shows them. */
function App({ scoped = false }: { scoped?: boolean }) {
  const [, setTick] = useState(0);
  rerender = () => setTick((tick) => tick + 1);
  return (
    <VirtariProvider theme="light" motion="reduced" colors={{ primarySolid: "#7c3aed", onPrimary: "#ffffff" }} fonts={{ sans: "Inter" }}>
      {scoped ? <ThemeScope scheme="dark" colors={{ text: "#eeeeee" }}>{tree}</ThemeScope> : tree}
    </VirtariProvider>
  );
}

test.each([false, true])("props written in place do not re-render what reads the theme (inside a scope: %s)", async (scoped) => {
  await renderTree(<App scoped={scoped} />);
  const mounted = renders;
  for (let i = 0; i < 5; i++) await act(async () => rerender());
  expect(renders - mounted).toBe(0);
  expect(screen.getByTestId("consumer")).toBeTruthy();
});

test("a changed value still reaches what reads the theme", async () => {
  let color = "";
  const Reader = () => { color = useTheme().color.primarySolid; return null; };
  const view = await renderTree(<VirtariProvider theme="light" colors={{ primarySolid: "#111111" }}><Reader /></VirtariProvider>);
  expect(color).toBe("#111111");
  await view.rerender(<VirtariProvider theme="light" colors={{ primarySolid: "#222222" }}><Reader /></VirtariProvider>);
  expect(color).toBe("#222222");
});

test("every control on glass shares one inked theme, and it differs from the page's only in the muted inks", async () => {
  const seen: ReturnType<typeof useTheme>[] = [];
  const Control = ({ on }: { on: boolean }) => { seen.push(useGlassTheme(on)); return null; };
  await renderTree(<VirtariProvider theme="light" motion="reduced"><Control on /><Control on /><Control on={false} /></VirtariProvider>);
  const [first, second, plain] = seen.slice(-3);
  expect(second).toBe(first);
  expect(first).not.toBe(plain);
  expect(first!.color.textMuted).not.toBe(plain!.color.textMuted);
  expect(first!.color.text).toBe(plain!.color.text);
});
