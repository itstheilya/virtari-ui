/*
 * The shaders as registry items, for the web and the React Native registry.
 * Each shader installs alone, so an app copies only the ones it draws, and
 * groups install the shaders of one use together.
 */
export const SHADER_CORE = "shaders-core";
/** Comes with the component, so that `virtari add shaders` draws something at once. */
const INCLUDED = "mesh";

const GROUPS = {
  touch: ["Touch", "that answer a finger or a mouse", ["ripple", "trail", "stir", "relief", "cloth", "filings"]],
  scroll: ["Scroll", "that answer scrolling", ["portal", "strata", "current", "melt"]],
  controls: ["Control", "that show the state of a control, such as a swiped row or a slider", ["wake", "pull", "swipe", "level", "edge", "reveal", "voice"]],
  backgrounds: ["Background", "for a hero, a card or an empty state", [
    "mesh", "liquid", "silk", "aurora", "film", "smoke", "gel", "fluted", "dots", "contour", "halo", "chrome", "caustics", "foam", "pins", "nebula", "filaments", "dust",
  ]],
};

/** The shader a source file of shaders-core holds, or null for a shared file. */
export const shaderOf = (file) => file.match(/^shaders\/(\w+)\.ts$/)?.[1].replace(/^index$/, "") || null;

/** Whether an installed core has this file. The list of all shaders comes only with the item that installs them all. */
export const isSharedFile = (file) => !file.startsWith("shaders/");

/** The core's entry point without the list of all shaders. */
export function installedCoreIndex(text) {
  const line = 'export * from "./shaders";\n';
  if (!text.includes(line)) throw new Error("shaders-core/src/index.ts no longer exports ./shaders, so the registry cannot leave it out");
  return text.replace(line, "");
}

/** What the component needs besides its own imports. */
export const COMPONENT_NEEDS = [`shader-${INCLUDED}`];
export const EVERY_SHADER = "shaders-all";

/**
 * One item for each shader, one for each group and one for all.
 * `needs` are item names. `path` is where the shader is imported from in the app.
 */
export function shaderItems(files, targetDirectory) {
  const found = files.map(shaderOf).filter(Boolean).sort(), grouped = Object.values(GROUPS).flatMap(([, , names]) => names);
  const wrong = [...found.filter((name) => grouped.filter((each) => each === name).length !== 1), ...grouped.filter((name) => !found.includes(name))];
  if (wrong.length) throw new Error(`Every shader belongs to exactly one group in scripts/lib/shader-items.mjs. Check: ${[...new Set(wrong)].join(", ")}`);
  const title = (name) => name[0].toUpperCase() + name.slice(1);
  return [
    ...found.map((name) => ({
      name: `shader-${name}`, type: "registry:lib", title: `${title(name)} Shader`, description: `The ${name} shader, with the Shader component that draws it.`,
      needs: [name === INCLUDED ? `virtari-${SHADER_CORE}` : "shaders"], file: `shaders/${name}.ts`,
      docs: `Import { ${name} } from "./${targetDirectory}/shaders/${name}" and pass it to Shader from "./src/virtari/components/shaders".`,
    })),
    ...Object.entries(GROUPS).map(([group, [label, use, names]]) => ({
      name: `shaders-${group}`, type: "registry:block", title: `${label} Shaders`, description: `The ${names.length} shaders ${use}: ${names.join(", ")}.`, needs: names.map((name) => `shader-${name}`),
    })),
    { name: EVERY_SHADER, type: "registry:block", title: "All Shaders", description: `All ${found.length} shaders. Prefer single ones or a group for a smaller app.`, needs: Object.keys(GROUPS).map((group) => `shaders-${group}`), file: "shaders/index.ts", docs: `Import any shader from "./${targetDirectory}/shaders".` },
  ];
}
