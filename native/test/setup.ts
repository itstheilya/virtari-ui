import { setUpTests } from "react-native-reanimated";

setUpTests();
// eslint-disable-next-line @typescript-eslint/no-require-imports
jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
// Only for tests that ask for the Skia environment: `@jest-environment react-native-skia/jestEnv.js`.
// eslint-disable-next-line @typescript-eslint/no-require-imports
if ("CanvasKit" in globalThis) require("react-native-skia/jestSetup.js");
