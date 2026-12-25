import { toSksl, type ShaderDefinition } from "@virtari-packages/native-shaders-core";
import { Platform } from "react-native";
import { AlphaType, ColorType, Skia, type SkImage, type SkRuntimeEffect } from "react-native-skia";

const effects = new WeakMap<ShaderDefinition, SkRuntimeEffect | null>();
/** Compiled once for each shader. Null when the device rejects the source. */
export function compile(shader: ShaderDefinition): SkRuntimeEffect | null {
  let effect = effects.get(shader);
  if (effect === undefined) {
    try { effect = Skia.RuntimeEffect.Make(toSksl(shader)); } catch { effect = null; }
    if (!effect) console.error(`Virtari shader "${shader.name}" did not compile. A plain gradient is shown instead.`);
    effects.set(shader, effect);
  }
  return effect;
}

export type Four = [number, number, number, number];
export interface Spec { key: string; default: number; min: number; max: number }
export const specsOf = (shader: ShaderDefinition): Spec[] => Object.entries<{ default: number; min: number; max: number }>(shader.params).map(([key, value]) => ({ key, default: value.default, min: value.min, max: value.max }));

/** `paramsOf`, for the UI thread. */
export function clampParams(specs: readonly Spec[], values: Partial<Record<string, number>>): Four {
  "worklet";
  const out: Four = [0, 0, 0, 0];
  for (let index = 0; index < specs.length && index < 4; index++) {
    const spec = specs[index]!;
    out[index] = Math.min(spec.max, Math.max(spec.min, values[spec.key] ?? spec.default));
  }
  return out;
}

export const phone = () => Platform.OS !== "web" || typeof matchMedia !== "function" || matchMedia("(pointer: coarse)").matches;

/** The cells of a simulation as an image of half floats, which a shader reads as numbers. */
export function sheetOf(columns: number, rows: number, texels: Uint16Array): SkImage | null {
  "worklet";
  const bytes = new Uint8Array(texels.buffer, texels.byteOffset, texels.byteLength);
  return Skia.Image.MakeImage({ width: columns, height: rows, alphaType: AlphaType.Opaque, colorType: ColorType.RGBA_F16 }, Skia.Data.fromBytes(bytes), columns * 8);
}
