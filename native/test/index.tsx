import type { ReactElement } from "react";
import { render as renderTree } from "@testing-library/react-native";
import { VirtariProvider, type VirtariProviderProps } from "@virtari-packages/native-core";

export * from "@testing-library/react-native";

/** Renders inside a provider, with motion reduced so a test never waits for a spring. */
export const render = (element: ReactElement, provider?: Omit<VirtariProviderProps, "children">) =>
  renderTree(element, { wrapper: ({ children }) => <VirtariProvider theme="light" motion="reduced" {...provider}>{children}</VirtariProvider> });
