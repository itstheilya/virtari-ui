import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import * as pack from "../dist/index.js";

const {
  SHADER_LIMITS, SHADER_PALETTES, SHADER_STRENGTH, createInput, createPalette, densityFor, grainTile, hueOf, paletteFrom, paramsOf, rgbToLab, strengthOf, moveInput, placeInput, pressInput, releaseInput, scrollInput, stepInput, toGlsl, toSksl,
} = pack;

/** Every shader the package exports, with the name it is exported under. New ones are picked up by themselves. */
const SHADERS = Object.entries(pack).filter(([, value]) => value && typeof value === "object" && typeof value.source === "string");

/** The lightness of the Virtari page and card in each theme, as the browser check measures them. A palette has to clear the nearer one. */
const GROUNDS = { light: [0.975, 0, 0.002], dark: [0.209, 0.004, -0.01] };
const BRAND_HUES = Array.from({ length: 24 }, (_, index) => index * 15);
/** Documented in palettes.ts: neighbors are at most this many degrees of hue apart. */
const HUE_LIMIT = 75;
/** How far a linear sRGB channel may leave 0 to 1. The shader clips what is left. */
const GAMUT_SLACK = 0.06;

const chromaOf = ([, a, b]) => Math.hypot(a, b);
const hueGap = (from, to) => Math.abs(((hueOf(to) - hueOf(from) + 540) % 360) - 180);
const toLinearRgb = ([l, a, b]) => {
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
};

function eachPalette(visit) {
  for (const name of SHADER_PALETTES) {
    for (const theme of ["light", "dark"]) {
      for (const brandHue of BRAND_HUES) {
        visit(createPalette(name, { ground: GROUNDS[theme], brandHue, accentHue: 130, dark: theme === "dark" }), `${name} ${theme} at brand hue ${brandHue}`, theme);
      }
    }
  }
}

test("there are named palettes and each gives a ground and four colors", () => {
  assert.ok(SHADER_PALETTES.length >= 8);
  assert.equal(new Set(SHADER_PALETTES).size, SHADER_PALETTES.length);
  assert.ok(SHADER_PALETTES.includes("brand"), "brand is the default of the component");
  eachPalette((palette, label) => {
    assert.equal(palette.colors.length, 4, label);
    for (const color of [palette.ground, ...palette.colors]) {
      assert.equal(color.length, 3, label);
      assert.ok(color.every(Number.isFinite), label);
    }
  });
});

test("palette lightness moves one way from the ground: down in light, up in dark", () => {
  eachPalette((palette, label, theme) => {
    const steps = [palette.ground, ...palette.colors].map(([l]) => l);
    for (let index = 1; index < steps.length; index++) {
      const move = steps[index] - steps[index - 1];
      assert.ok(theme === "light" ? move < 0 : move > 0, `${label}: step ${index} goes ${move.toFixed(3)}`);
    }
  });
});

test("palettes stay close to the sRGB gamut for every brand hue", () => {
  eachPalette((palette, label) => {
    palette.colors.forEach((color, index) => {
      const over = Math.max(...toLinearRgb(color).map((value) => Math.max(-value, value - 1)));
      assert.ok(over <= GAMUT_SLACK + 1e-6, `${label}: color ${index + 1} leaves sRGB by ${over.toFixed(3)}`);
    });
  });
});

test("a brand hue with room in sRGB keeps the authored chroma, a narrow one keeps its hue and lightness", () => {
  const blue = hueOf(rgbToLab(0x48 / 255, 0x66 / 255, 0xe0 / 255));
  const wide = createPalette("brand", { ground: GROUNDS.light, brandHue: blue, accentHue: 130, dark: false });
  assert.deepEqual(wide.colors.map((color) => chromaOf(color).toFixed(3)), ["0.035", "0.095", "0.179", "0.260"]);
  const narrow = createPalette("brand", { ground: GROUNDS.light, brandHue: 190, accentHue: 130, dark: false });
  assert.ok(chromaOf(narrow.colors[3]) < 0.26, "cyan has less room, so the strongest color loses chroma");
  assert.equal(narrow.colors[3][0], 0.52);
  assert.ok(Math.abs(((hueOf(narrow.colors[3]) - 194 + 540) % 360) - 180) < 0.01, "the hue is kept: 190 + 4");
});

test("neighbor colors are at most 75 degrees of hue apart", () => {
  eachPalette((palette, label) => {
    if (label.startsWith("spark")) return;
    for (let index = 1; index < 4; index++) {
      // A color with no chroma has no hue to compare.
      if (chromaOf(palette.colors[index]) < 1e-4 || chromaOf(palette.colors[index - 1]) < 1e-4) continue;
      const gap = hueGap(palette.colors[index - 1], palette.colors[index]);
      assert.ok(gap <= HUE_LIMIT + 1e-6, `${label}: colors ${index} and ${index + 1} are ${gap.toFixed(1)} degrees apart`);
    }
  });
});

test("spark passes a pale step between its two hues", () => {
  for (const dark of [false, true]) {
    const { colors } = createPalette("spark", { ground: GROUNDS[dark ? "dark" : "light"], brandHue: 292, accentHue: 130, dark });
    const pale = colors[dark ? 2 : 1], lime = colors[dark ? 3 : 0];
    assert.ok(chromaOf(pale) < 0.1 && pale[0] >= 0.8);
    assert.ok(hueGap(lime, [0, Math.cos((130 * Math.PI) / 180), Math.sin((130 * Math.PI) / 180)]) < 0.01);
  }
});

test("quiet never moves a palette further than muted text allows", () => {
  eachPalette((palette, label) => {
    const reach = Math.max(...palette.colors.map(([l]) => Math.abs(l - palette.ground[0])));
    assert.ok(strengthOf("quiet", palette) * reach <= 0.11 + 1e-9, label);
  });
});

test("brand palettes turn with the brand hue and the others do not", () => {
  const at = (name, brandHue) => createPalette(name, { ground: GROUNDS.light, brandHue, accentHue: 130, dark: false }).colors[2];
  assert.ok(hueGap(at("brand", 20), at("brand", 140)) > 100);
  for (const name of ["dusk", "tide", "ember", "moss"]) assert.deepEqual(at(name, 20), at(name, 140), name);
});

test("your own colors are spread over four places in the order given", () => {
  const ground = GROUNDS.light, a = [0.9, 0.02, 0.01], b = [0.6, 0.1, -0.05], c = [0.3, 0.05, 0.1];
  assert.throws(() => paletteFrom([], ground), /at least one color/);
  assert.deepEqual(paletteFrom([a], ground).colors, [a, a, a, a]);
  const two = paletteFrom([a, b], ground).colors;
  assert.deepEqual([two[0], two[3]], [a, b]);
  assert.ok(Math.abs(two[1][0] - 0.8) < 1e-9 && Math.abs(two[2][0] - 0.7) < 1e-9);
  const three = paletteFrom([a, b, c], ground).colors;
  assert.deepEqual([three[0], three[3]], [a, c]);
  assert.ok(three[1][0] > three[2][0], "the order is kept");
  assert.deepEqual(paletteFrom([a, b, c, a], ground).colors.map((color) => color.map((value) => +value.toFixed(9))), [a, b, c, a]);
  assert.equal(paletteFrom([a, b], ground).ground, ground);
});

test("rgbToLab and hueOf agree with known colors", () => {
  const near = (actual, expected, label) => actual.forEach((value, index) => assert.ok(Math.abs(value - expected[index]) < 2e-3, `${label}: ${actual}`));
  near(rgbToLab(1, 1, 1), [1, 0, 0], "white");
  near(rgbToLab(0, 0, 0), [0, 0, 0], "black");
  near(rgbToLab(1, 0, 0), [0.628, 0.2249, 0.1258], "red");
  near(rgbToLab(0, 0, 1), [0.452, -0.0324, -0.3115], "blue");
  assert.ok(Math.abs(hueOf(rgbToLab(1, 0, 0)) - 29.2) < 0.2);
  near(toLinearRgb(rgbToLab(0.2, 0.5, 0.8)).map((value) => (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)), [0.2, 0.5, 0.8], "round trip");
});

test("strength names are ordered and numbers are kept inside 0 to 1", () => {
  assert.ok(0 < SHADER_STRENGTH.quiet && SHADER_STRENGTH.quiet < SHADER_STRENGTH.soft && SHADER_STRENGTH.soft < SHADER_STRENGTH.vivid);
  assert.equal(SHADER_STRENGTH.vivid, 1);
  for (const name of Object.keys(SHADER_STRENGTH)) assert.equal(strengthOf(name), SHADER_STRENGTH[name]);
  assert.deepEqual([-1, 0, 0.4, 1, 3].map((value) => strengthOf(value)), [0, 0, 0.4, 1, 1]);
});

test("paramsOf gives defaults, keeps the order of the definition and clamps to the limits", () => {
  const shader = { name: "x", kind: "field", source: "", still: 0, params: { first: { default: 0.5, min: 0, max: 1 }, second: { default: 3, min: 2, max: 8 }, third: { default: -1, min: -2, max: 0 } } };
  assert.deepEqual(paramsOf(shader), [0.5, 3, -1, 0]);
  assert.deepEqual(paramsOf(shader, {}), [0.5, 3, -1, 0]);
  assert.deepEqual(paramsOf(shader, { second: 5 }), [0.5, 5, -1, 0]);
  assert.deepEqual(paramsOf(shader, { third: -9, first: 9, second: 1 }), [1, 2, -2, 0]);
  assert.deepEqual(paramsOf(shader, { second: undefined, unknown: 4 }), [0.5, 3, -1, 0]);
  assert.deepEqual(paramsOf({ ...shader, params: {} }, { first: 1 }), [0, 0, 0, 0]);
});

test("densityFor keeps the wanted density until the box is larger than the budget", () => {
  assert.equal(densityFor(400, 300, 2, SHADER_LIMITS.pixels.phone), 2);
  assert.equal(densityFor(400, 300, 1, SHADER_LIMITS.pixels.phone), 1);
  const large = densityFor(1920, 1080, 2, SHADER_LIMITS.pixels.phone);
  assert.ok(large < 2);
  assert.ok(Math.abs(1920 * 1080 * large * large - SHADER_LIMITS.pixels.phone) < 1, "it fills exactly the budget");
  assert.ok(densityFor(1920, 1080, 2, SHADER_LIMITS.pixels.desktop) > large);
  assert.ok(Number.isFinite(densityFor(0, 0, 2, SHADER_LIMITS.pixels.phone)), "an empty box does not divide by zero");
  assert.equal(densityFor(0, 0, 2, SHADER_LIMITS.pixels.phone), 2);
});

test("the limits are the documented ones", () => {
  assert.equal(SHADER_LIMITS.fps, 30);
  assert.equal(SHADER_LIMITS.density, 2);
  assert.ok(SHADER_LIMITS.pixels.phone < SHADER_LIMITS.pixels.desktop);
});

test("the grain tile is fine, even and the same every time", () => {
  const size = 128, tile = grainTile(size);
  assert.equal(tile.length, size * size * 4);
  assert.deepEqual(grainTile(size), tile, "the same tile on the server and in the browser");
  assert.equal(grainTile(32).length, 32 * 32 * 4);
  let white = 0, signed = 0, total = 0;
  const value = new Float32Array(size * size);
  for (let index = 0; index < size * size; index++) {
    const [r, g, b, a] = tile.subarray(index * 4, index * 4 + 4);
    assert.ok((r === 0 || r === 255) && r === g && g === b, "only black or white, the amount is in alpha");
    if (r) white++;
    value[index] = (r ? 1 : -1) * a;
    signed += value[index];
    total += a;
  }
  assert.ok(total / (size * size) > 20, "there is grain to see");
  assert.ok(Math.abs(white / (size * size) - 0.5) < 0.03, "as much white as black, so it does not tint");
  assert.ok(Math.abs(signed) / total < 0.02, "it neither lightens nor darkens the image");
  // No blotches: the average over any 8 by 8 block, wrapping at the edges, is far below one pixel's amount.
  const mean = total / (size * size);
  let worst = 0;
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      let sum = 0;
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) sum += value[((y + j) % size) * size + ((x + i) % size)];
      worst = Math.max(worst, Math.abs(sum / 64));
    }
  }
  assert.ok(worst < mean * 0.25, `a block averages ${worst.toFixed(1)} against ${mean.toFixed(1)} per pixel`);
});

test("every shader is exported under its own name, once", () => {
  assert.ok(SHADERS.some(([key]) => key === "mesh"), "mesh is the default background");
  for (const [key, shader] of SHADERS) assert.equal(shader.name, key, `export ${key} is named ${shader.name}`);
  const names = SHADERS.map(([, shader]) => shader.name);
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.match(name, /^[a-z][a-z0-9]*$/, "a name is one lowercase word, so it is also a valid identifier in the source");
});

test("every shader has at most four params with defaults inside their limits", () => {
  for (const [, shader] of SHADERS) {
    const params = Object.entries(shader.params);
    assert.ok(params.length <= 4, `${shader.name} has ${params.length} params and u_param holds four`);
    for (const [key, { default: base, min, max }] of params) {
      assert.ok([base, min, max].every(Number.isFinite), `${shader.name}.${key}`);
      assert.ok(min < max, `${shader.name}.${key}: min ${min} is not below max ${max}`);
      assert.ok(min <= base && base <= max, `${shader.name}.${key}: default ${base} is outside ${min} to ${max}`);
    }
    assert.deepEqual(paramsOf(shader).slice(0, params.length), params.map(([, param]) => param.default));
  }
});

test("every shader states its kind, still frame and grain within range", () => {
  for (const [, shader] of SHADERS) {
    assert.ok(["field", "detail"].includes(shader.kind), shader.name);
    assert.ok(Number.isFinite(shader.still) && shader.still >= 0, `${shader.name}.still`);
    if (shader.grain !== undefined) assert.ok(shader.grain >= 0 && shader.grain <= 1, `${shader.name}.grain`);
    if (shader.resolution !== undefined) {
      assert.equal(shader.kind, "field", `${shader.name}: only a field is drawn small`);
      assert.ok(shader.resolution > 0 && shader.resolution <= 2, `${shader.name}.resolution`);
    }
    const reads = { pointer: /u_pointer|u_velocity|u_hold/, trail: /u_trail\d/, taps: /u_tap\d/, scroll: /u_scroll/ };
    for (const [kind, pattern] of Object.entries(reads)) assert.equal(pattern.test(shader.source) || (kind === "pointer" && Boolean(shader.sim)), (shader.input ?? []).includes(kind), `${shader.name} lists ${kind} exactly when it reads it`);
    // A simulation is moved by the finger, so it needs one.
    assert.equal(/\bsim\(/.test(shader.source), Boolean(shader.sim), `${shader.name} has matter exactly when it reads it`);
  }
});

test("every shader source keeps to the part of GLSL that WebGL and Skia share", () => {
  const builtIn = new Set(["main", "paint", "labToRgb", "dither", "ditherHash", "hash", "noise", "noiseGradient", "fbm", "rotate", "ramp", "rampStep", "wind", "sim", "mix", "clamp", "smoothstep", "step", "length", "distance", "dot", "cross", "normalize", "fract", "floor", "ceil", "mod", "min", "max", "abs", "sign", "pow", "exp", "log", "sqrt", "sin", "cos", "tan", "atan", "reflect"]);
  for (const [, shader] of SHADERS) {
    const { source, name } = shader;
    assert.match(source, /vec4\s+shade\s*\(\s*vec2\s+uv\s*,\s*vec2\s+p\s*,\s*vec2\s+px\s*,\s*float\s+t\s*\)/, `${name} defines shade(uv, p, px, t)`);
    assert.doesNotMatch(source, /^\s*#/m, `${name}: no preprocessor`);
    assert.doesNotMatch(source, /\b(dFdx|dFdy|fwidth|texture2D|texture|sampler2D|gl_FragCoord|gl_FragColor)\b/, `${name}: no derivatives, textures or WebGL names`);
    assert.doesNotMatch(source, /\bwhile\b/, `${name}: loops have constant bounds`);
    for (const [, helper] of source.matchAll(/^\s*(?:float|vec[234]|mat[234]|void|int|bool)\s+(\w+)\s*\(/gm)) {
      if (helper === "shade" || (helper === "wind" && source.includes(pack.wind))) continue;
      assert.ok(helper.startsWith(name), `${name}: helper ${helper} must start with the name of the shader`);
      assert.ok(!builtIn.has(helper), `${name}: helper ${helper} is named like a shared function`);
    }
    for (const param of ["x", "y", "z", "w"].slice(Object.keys(shader.params).length)) {
      assert.doesNotMatch(source, new RegExp(`u_param\\.${param}\\b`), `${name} reads u_param.${param} and has no param for it`);
    }
    for (const compose of [toGlsl, toSksl]) {
      const text = compose(shader);
      assert.ok(text.includes(source) && text.includes("vec4 paint(vec2 at)"), `${name} composes`);
      for (const used of shader.uses ?? []) assert.match(text, new RegExp(`\\b${used}\\s*\\(`), `${name} uses ${used}`);
    }
    assert.match(toGlsl(shader), /^precision highp float;/);
    assert.match(toSksl(shader), /half4 main\(vec2 at\)/);
  }
});

test("an unknown shared function is an error when the source is composed", () => {
  assert.throws(() => toGlsl({ name: "x", kind: "field", source: "", still: 0, params: {}, uses: ["nothing"] }), /Unknown shader function "nothing"/);
});

test("input follows a finger, swings after a press and comes to rest", () => {
  const input = createInput();
  assert.equal(stepInput(input, 0.016), false, "nothing moves at rest");
  pressInput(input, 0.2, 0.3);
  assert.deepEqual(input.place.slice(0, 2), [0.2, 0.3], "it starts under the finger instead of flying in");
  let peak = 0;
  for (let index = 1; index <= 60; index++) { moveInput(input, 0.2 + index * 0.01, 0.3); stepInput(input, 1 / 60); peak = Math.max(peak, input.hold); }
  assert.ok(peak > 1, "the press is a spring");
  assert.ok(input.velocity[0] > 0.1 && Math.abs(input.velocity[1]) < 0.01);
  assert.ok(input.trail[5][0] < input.trail[0][0], "the chain lags behind");
  assert.ok(input.taps[0][2] > 0.9 && input.taps[1][2] === -1);
  releaseInput(input, true);
  let steps = 0;
  while (stepInput(input, 1 / 60) && steps < 600) steps++;
  assert.ok(steps < 300, `it rests after ${steps} frames`);
  assert.ok(input.place[2] < 0.01 && Math.abs(input.hold) < 0.01);
});

test("scrolling gives a place and a speed that dies down, and late frames stay stable", () => {
  const input = createInput();
  placeInput(input, 0.1);
  assert.deepEqual(input.scroll, [0.1, 0]);
  for (let index = 1; index <= 30; index++) { scrollInput(input, 0.1 + index * 0.02, 40); stepInput(input, 1 / 60); }
  assert.ok(input.scroll[1] > 0.5 && input.scroll[0] > 0.5);
  pressInput(input, 0.5, 0.5);
  for (let index = 0; index < 60; index++) { stepInput(input, 0.5); assert.ok(Math.abs(input.hold) < 2); }
  assert.ok(Math.abs(input.scroll[1]) < 0.01);
});

/** A finger that presses at `x`, `y`, moves by `dx` in a second, and lifts after `down` seconds. */
function play(shader, seconds, { x = 0.5, y = 0.5, dx = 0, down = 0.2, width = 400, height = 300, cells = 4800, each = () => {} } = {}) {
  const input = createInput(), sim = shader.sim.create(width, height, cells);
  pressInput(input, x, y);
  let moving = true, now = 0;
  for (; now < seconds && moving; now += 1 / 60) {
    if (now < down) moveInput(input, x + dx * now, y); else releaseInput(input, true);
    const springs = stepInput(input, 1 / 60);
    moving = shader.sim.step(sim, input, 1 / 60) || springs;
    each(sim, now);
  }
  return { sim, now, moving };
}
const at = (sim, field, x, y) => field[(Math.round(y * (sim.rows - 1)) + 1) * (sim.columns + 2) + Math.round(x * (sim.columns - 1)) + 1];
const MATTER = SHADERS.map(([, shader]) => shader).filter((shader) => shader.sim);

test("a shader brings only the matter it uses, and the shared files know none", () => {
  const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  for (const file of readdirSync(new URL("../src", import.meta.url)).filter((name) => name.endsWith(".ts"))) assert.doesNotMatch(read(file), /from "\.\/matter/, file);
  for (const [name, shader] of SHADERS) assert.deepEqual([...read(`shaders/${name}.ts`).matchAll(/from "\.\.\/matter\/(\w+)"/g)].map(([, kind]) => kind), shader.sim ? [shader.sim.kind] : [], name);
});

test("no matter blows up, on a phone, on a desktop or with late frames, and all of it comes to rest", () => {
  assert.ok(MATTER.length >= 6);
  for (const shader of MATTER) {
    for (const cells of Object.values(shader.sim.cells)) {
      let most = 0;
      const { sim, moving } = play(shader, 60, { x: 0.2, dx: 1.5, down: 0.4, cells, each: ({ a }) => { for (const value of a) most = Math.max(most, Math.abs(value)); } });
      assert.ok(Number.isFinite(most) && most > 0, `${shader.name} moves`);
      assert.ok(most < (shader.sim.kind === "water" ? 140 : 3000), `${shader.name} stays in bounds, not ${most}`);
      assert.equal(moving, false, `${shader.name} rests after a minute`);
      assert.ok(shader.sim.read(sim).every((value, index) => value === (index % 4 === 3 ? 0x3c00 : 0)), `${shader.name} is flat again`);
    }
  }
});

test("a press on water runs outwards the same way in every direction and comes back from the edge", () => {
  const shader = MATTER.find(({ name }) => name === "ripple"), seen = [];
  play(shader, 3, { down: 0.1, each: (sim, now) => { seen.push([now, at(sim, sim.a, 0.5, 0.5), at(sim, sim.a, 0.75, 0.5), at(sim, sim.a, 0.25, 0.5)]); } });
  const first = seen.find(([, , right]) => Math.abs(right) > 0.2)[0], center = seen.find(([, middle]) => Math.abs(middle) > 0.2)[0];
  assert.ok(center < first, "the middle moves first");
  assert.ok(first > 0.1 && first < 0.6, `it arrives after ${first} seconds`);
  for (const [, , right, left] of seen) assert.ok(Math.abs(right - left) < 1.5, "both sides alike");
});

test("a stirred liquid stays as large as it is: what flows into a place flows out", () => {
  const shader = MATTER.find(({ name }) => name === "stir");
  const { sim } = play(shader, 0.5, { x: 0.3, dx: 0.8, down: 1 }), wide = sim.columns + 2;
  let flow = 0, gap = 0;
  for (let j = 2; j < sim.rows; j++) for (let i = 2; i < sim.columns; i++) {
    const cell = j * wide + i;
    flow += Math.abs(sim.a[cell]) + Math.abs(sim.b[cell]);
    // Away from the finger, which pours a little in.
    if (i < sim.columns * 0.2) gap = Math.max(gap, Math.abs(sim.a[cell + 1] - sim.a[cell - 1] + sim.b[cell + wide] - sim.b[cell - wide]));
  }
  const mean = flow / (sim.columns * sim.rows);
  assert.ok(mean > 1, "it flows");
  assert.ok(gap < 3 * mean, `${gap} against ${mean}`);
});
