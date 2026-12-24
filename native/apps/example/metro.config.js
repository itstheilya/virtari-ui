const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const root = path.resolve(__dirname, "../..");
const config = getDefaultConfig(__dirname);
/* Chart types, geometry and formats are shared with the web, so they live outside this workspace. */
const chartsCore = path.resolve(root, "../packages/charts-core");
config.watchFolders = [root, chartsCore];
config.resolver.nodeModulesPaths = [path.join(root, "node_modules")];

// Packages ship TypeScript source, so the workspace resolves them to `src` without a build.
const fallback = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, name, platform) => {
  const own = name.match(/^@virtari-packages\/(native-[^/]+)$/);
  if (own) return (fallback ?? context.resolveRequest)(context, path.join(root, "packages", own[1], "src/index"), platform);
  if (name === "@virtari-packages/charts-core") return (fallback ?? context.resolveRequest)(context, path.join(chartsCore, "src/index"), platform);
  return (fallback ?? context.resolveRequest)(context, name, platform);
};
module.exports = config;
