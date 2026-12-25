/** @jest-environment react-native-skia/jestEnv.js */
import * as pack from "@virtari-packages/native-shaders-core";
import { SHADER_PALETTES, createInput, createPalette, createSim, inputUniforms, moveInput, paramsOf, pressInput, readSim, scrollInput, stepInput, stepSim, toSksl, type ShaderDefinition, type ShaderInputState, type Sim } from "@virtari-packages/native-shaders-core";

/* The real Skia compiler, as WebAssembly. A shader added to shaders-core is picked up from its export. */
interface Kit {
  RuntimeEffect: { Make(source: string, onError?: (message: string) => void): Effect | null };
  MakeSurface(width: number, height: number): { getCanvas(): { drawPaint(paint: unknown): void }; makeImageSnapshot(): { readPixels(x: number, y: number, info: unknown): Uint8Array | null }; flush(): void };
  Paint: new () => { setShader(shader: unknown): void };
  MakeImage(info: unknown, bytes: Uint8Array, bytesPerRow: number): { makeShaderOptions(...how: unknown[]): unknown } | null;
  TileMode: { Clamp: unknown };
  FilterMode: { Linear: unknown };
  MipmapMode: { None: unknown };
  AlphaType: { Unpremul: unknown; Opaque: unknown };
  ColorType: { RGBA_8888: unknown; RGBA_F16: unknown };
  ColorSpace: { SRGB: unknown };
}
interface Effect { getUniformCount(): number; getUniformName(index: number): string; getUniform(index: number): { columns: number; rows: number }; makeShader(uniforms: number[]): unknown; makeShaderWithChildren(uniforms: number[], children: unknown[]): unknown }
const kit = (globalThis as unknown as { CanvasKit: Kit }).CanvasKit;

const isShader = (value: unknown): value is ShaderDefinition => !!value && typeof value === "object" && "source" in value && "kind" in value && "params" in value;
const shaders = Object.values(pack).filter(isShader);

function build(shader: ShaderDefinition): Effect {
  let message = "";
  const effect = kit.RuntimeEffect.Make(toSksl(shader), (text) => { message = text; });
  if (!effect) throw new Error(`Shader "${shader.name}" does not compile as SkSL:\n${message}`);
  return effect;
}

/** A finger that pressed, moved and is still down, on a box that scrolls. */
function touched(sim?: Sim | null, shader?: ShaderDefinition): ShaderInputState {
  const input = createInput();
  pressInput(input, 0.3, 0.4);
  for (let index = 0; index < 12; index++) { moveInput(input, 0.3 + index * 0.03, 0.4); scrollInput(input, 0.5 + index * 0.01, 12); stepInput(input, 1 / 60); if (sim) stepSim(sim, input, 1 / 60, shader!.sim!); }
  return input;
}

const SIZE = 48;
const matterOf = (shader: ShaderDefinition) => (shader.sim ? createSim(shader.sim.kind, SIZE, SIZE, 400) : null);

/** Draws one frame on the processor and returns its pixels. */
function draw(shader: ShaderDefinition, time: number, dark = false, input = createInput(), sim: Sim | null = null, size = SIZE): Uint8Array {
  const effect = build(shader);
  const palette = createPalette("brand", { ground: dark ? [0.2, 0, 0] : [0.98, 0, 0], brandHue: 265, accentHue: 130, dark });
  const values: Record<string, number[]> = {
    u_size: [size, size], u_time: [time], u_scale: [1], u_angle: [0], u_seed: [0], u_mirror: [0], u_dark: [dark ? 1 : 0], u_strength: [1], u_density: [1],
    u_pointer: input.place, u_param: paramsOf(shader), u_ground: [...palette.ground],
    u_c1: [...palette.colors[0]], u_c2: [...palette.colors[1]], u_c3: [...palette.colors[2]], u_c4: [...palette.colors[3]],
  };
  // Only what the shader lists in `input` is declared, and Skia needs every declared uniform.
  for (const [name, value] of Object.entries(inputUniforms(input, shader.input))) values[name] = [value].flat();
  if (shader.sim) values.u_grid = sim ? [sim.columns, sim.rows] : [1, 1];
  const uniforms: number[] = [];
  for (let index = 0; index < effect.getUniformCount(); index++) {
    const name = effect.getUniformName(index), { columns, rows } = effect.getUniform(index), value = values[name];
    if (!value || value.length !== columns * rows) throw new Error(`Shader "${shader.name}" declares the uniform ${name}, which <Shader> does not set`);
    uniforms.push(...value);
  }
  const surface = kit.MakeSurface(size, size), paint = new kit.Paint();
  const cells = sim ? readSim(sim) : new Uint16Array([0, 0, 0, 0x3c00]), [columns, rows] = values.u_grid ?? [1, 1];
  // As the component does it: half floats, read as numbers.
  const sheet = shader.sim && kit.MakeImage({ width: columns, height: rows, alphaType: kit.AlphaType.Opaque, colorType: kit.ColorType.RGBA_F16, colorSpace: kit.ColorSpace.SRGB }, new Uint8Array(cells.buffer), columns! * 8)!;
  paint.setShader(sheet ? effect.makeShaderWithChildren(uniforms, [sheet.makeShaderOptions(kit.TileMode.Clamp, kit.TileMode.Clamp, kit.FilterMode.Linear, kit.MipmapMode.None)]) : effect.makeShader(uniforms));
  surface.getCanvas().drawPaint(paint);
  surface.flush();
  const pixels = surface.makeImageSnapshot().readPixels(0, 0, { width: size, height: size, alphaType: kit.AlphaType.Unpremul, colorType: kit.ColorType.RGBA_8888, colorSpace: kit.ColorSpace.SRGB });
  if (!pixels) throw new Error(`Shader "${shader.name}" could not be read back`);
  return pixels;
}

test("the pack exports shaders", () => {
  expect(shaders.length).toBeGreaterThan(0);
  expect(new Set(shaders.map((shader) => shader.name)).size).toBe(shaders.length);
});

describe.each(shaders.map((shader) => [shader.name, shader] as const))("%s", (_name, shader) => {
  test("compiles with Skia", () => {
    expect(() => build(shader)).not.toThrow();
  });

  test("has at most four numbers, a still frame and a known kind", () => {
    expect(Object.keys(shader.params).length).toBeLessThanOrEqual(4);
    for (const { default: base, min, max } of Object.values(shader.params)) expect(min <= base && base <= max).toBe(true);
    expect(Number.isFinite(shader.still)).toBe(true);
    expect(["field", "detail"]).toContain(shader.kind);
  });

  test.each([false, true])("draws real colors, dark %s", (dark) => {
    const pixels = draw(shader, shader.still, dark);
    expect(pixels.some((value) => Number.isNaN(value))).toBe(false);
    const alphas = pixels.filter((_, index) => index % 4 === 3);
    // Only the band of surge is drawn, over the page it crosses.
    if (shader.kind === "field" && shader.name !== "surge") expect(alphas.every((alpha) => alpha === 255)).toBe(true);
    // A layer that only shows a touch is empty at rest. The next test draws it under a finger.
    else if (shader.input?.includes("trail")) expect(alphas.every((alpha) => alpha === 0)).toBe(true);
    else expect(alphas.some((alpha) => alpha > 0)).toBe(true);
  });

  if (shader.input?.length) test(`reacts to ${shader.input.join(", ")}: declares those uniforms and no others, and draws under a finger`, () => {
    const effect = build(shader), declared = new Set(Array.from({ length: effect.getUniformCount() }, (_, index) => effect.getUniformName(index)));
    const all = Object.keys(inputUniforms(createInput(), ["pointer", "trail", "taps", "scroll"])), wanted = Object.keys(inputUniforms(createInput(), shader.input));
    expect(all.filter((name) => declared.has(name)).sort()).toEqual(wanted.sort());
    const rest = draw(shader, shader.still), sim = matterOf(shader), live = draw(shader, shader.still, false, touched(sim, shader), sim);
    const alphas = live.filter((_, index) => index % 4 === 3);
    if (shader.kind === "field") expect(alphas.every((alpha) => alpha === 255)).toBe(true);
    expect(live.some((value, index) => value !== rest[index])).toBe(true);
  });
  else test("declares no input uniforms", () => {
    const effect = build(shader), declared = Array.from({ length: effect.getUniformCount() }, (_, index) => effect.getUniformName(index));
    expect(declared.filter((name) => /^u_(velocity|hold|trail|tap|scroll)/.test(name))).toEqual([]);
  });
});

test("every palette gives the four colors a shader reads", () => {
  for (const name of SHADER_PALETTES) for (const dark of [false, true]) {
    const palette = createPalette(name, { ground: [dark ? 0.2 : 0.98, 0, 0], brandHue: 265, accentHue: 130, dark });
    expect(palette.colors).toHaveLength(4);
    expect(palette.colors.flat().every(Number.isFinite)).toBe(true);
  }
});
