module.exports = {
  preset: "jest-expo",
  rootDir: __dirname,
  resolver: "react-native-reanimated/jest/resolver.js",
  testMatch: ["<rootDir>/packages/*/test/**/*.test.ts?(x)"],
  // charts-core lives outside this workspace, so its compiled helpers are looked up here.
  modulePaths: ["<rootDir>/node_modules"],
  setupFiles: ["react-native-gesture-handler/jestSetup.js"],
  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],
  moduleNameMapper: {
    "/installUIRuntimeBindings$": "<rootDir>/test/noop.ts",
    "^@virtari-packages/native-test$": "<rootDir>/test/index.tsx",
    // The builds of d3 that Node can load without a transform.
    "^(d3-[a-z-]+|internmap)$": "<rootDir>/node_modules/$1/dist/$1.js",
    "^@virtari-packages/charts-core$": "<rootDir>/../packages/charts-core/src",
    "^@virtari-packages/(native-[^/]+)$": "<rootDir>/packages/$1/src",
  },
};
