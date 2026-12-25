import { useMemo } from "react";
import { PixelRatio, StyleSheet, View } from "react-native";
import { useDerivedValue } from "react-native-reanimated";
import { Canvas, Fill, Group, Shader as Effect } from "react-native-skia";
import { SHADER_STRENGTH, createInput, inputUniforms, type ShaderDefinition } from "@virtari-packages/native-shaders-core";
import { clampParams, compile, phone, specsOf } from "./compile";
import { canvasPlan, type ShaderColors } from "./Shader.tokens";

export interface ShaderLayerProps<P extends string = string> {
  shader: ShaderDefinition<P>;
  /** From `readPalette`. */
  colors: ShaderColors;
  /** Of the box it lies over, in points. */
  width: number;
  height: number;
  /** A worklet that returns the numbers of the shader from shared values. */
  params: () => Partial<Record<P, number>>;
  /** Turned over, as in a right-to-left page. */
  mirror?: boolean;
}

const GROW = { flex: 1 } as const;
const CALM = Object.assign({ u_pointer: [0.5, 0.5, 0] }, inputUniforms(createInput(), []));

/**
 * A shader without a clock, a theme or a ground of its own, for an effect that
 * brings them, such as a wave across the app. For everything else use `Shader`,
 * which follows the theme, the size and reduced motion by itself.
 */
export function ShaderLayer<P extends string = string>({ shader, colors, width, height, params, mirror = false }: ShaderLayerProps<P>) {
  const effect = useMemo(() => compile(shader), [shader]), specs = useMemo(() => specsOf(shader), [shader]);
  const pixelRatio = PixelRatio.get(), plan = canvasPlan(width, height, shader, { pixelRatio, phone: phone() });
  const steady = useMemo(() => ({
    ...CALM, u_size: [width, height], u_time: shader.still, u_scale: 1, u_angle: 0, u_seed: 0, u_mirror: mirror ? 1 : 0, u_dark: colors.dark ? 1 : 0,
    u_strength: SHADER_STRENGTH.vivid, u_density: plan.density, u_ground: [...colors.palette.ground],
    u_c1: [...colors.palette.colors[0]], u_c2: [...colors.palette.colors[1]], u_c3: [...colors.palette.colors[2]], u_c4: [...colors.palette.colors[3]],
  }), [width, height, shader, mirror, colors, plan.density]);
  const uniforms = useDerivedValue(() => Object.assign({}, steady, { u_param: clampParams(specs, params()) }));
  if (!effect) return null;
  return (
    // Drawn small and enlarged by the compositor, as in `Shader`.
    <View pointerEvents="none" style={[styles.canvas, { width: plan.width / pixelRatio, height: plan.height / pixelRatio, transform: [{ scaleX: (width * pixelRatio) / plan.width }, { scaleY: (height * pixelRatio) / plan.height }] }]}>
      <Canvas style={GROW} colorSpace="srgb">
        <Group transform={[{ scale: 1 / pixelRatio }]}><Fill><Effect source={effect} uniforms={uniforms} /></Fill></Group>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({ canvas: { position: "absolute", top: 0, left: 0, transformOrigin: "left top" } });
