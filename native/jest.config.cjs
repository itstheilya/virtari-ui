module.exports = {
  preset: "jest-expo",
  rootDir: __dirname,
  resolver: "react-native-reanimated/jest/resolver.js",
  testMatch: ["<rootDir>/packages/*/test/**/*.test.ts?(x)"],
  setupFiles: ["react-native-gesture-handler/jestSetup.js"],
  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],
  moduleNameMapper: {
    "/installUIRuntimeBindings$": "<rootDir>/test/noop.ts",
    "^@virtari-packages/native-test$": "<rootDir>/test/index.tsx",
    "^@virtari-packages/charts-core$": "<rootDir>/../packages/charts-core/src",
    "^@virtari-packages/(native-[^/]+)$": "<rootDir>/packages/$1/src",
  },
};
