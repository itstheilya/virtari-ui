import { SHADER_LIMITS, SHADER_STRENGTH, createInput, densityFor, paramsOf, type ShaderDefinition } from "@virtari-packages/shaders-core";
import { readPalette, type ShaderPaletteInput } from "./color";
import { borrowPainter } from "./gl";

export interface ShaderLayer<P extends string> {
  /** Yours to place. It is sized by `resize`. */
  canvas: HTMLCanvasElement;
  /** Whether it can be drawn, known once the shader has compiled. */
  ready: Promise<boolean>;
  resize(width: number, height: number): void;
  /** Reads the colors in the theme of `host`. Returns whether that theme is dark. */
  color(host: HTMLElement, palette: ShaderPaletteInput): boolean;
  paint(params: Partial<Record<P, number>>, options?: { mirror?: boolean; time?: number }): void;
  dispose(): void;
}

/**
 * A shader drawn by hand, for an effect that lives outside React and has a clock
 * of its own, such as a wave across the page. For everything else use `Shader`,
 * which follows the theme, the size and reduced motion by itself. `null` without WebGL.
 */
export function createShaderLayer<P extends string>(shader: ShaderDefinition<P>): ShaderLayer<P> | null {
  const canvas = document.createElement("canvas"), context = canvas.getContext("2d");
  const lease = context && borrowPainter(() => {});
  if (!lease) return null;
  const { painter } = lease, rest = createInput().place;
  let width = 1, height = 1, density = 1, colors: ReturnType<typeof readPalette> | null = null, gone = false;
  const draw = (target: CanvasRenderingContext2D, params: Partial<Record<string, number>>, mirror = false, time = shader.still) => colors ? painter.paint({
    shader, palette: colors.palette, dark: colors.dark, width, height, density, time, scale: 1, angle: 0, seed: 0, mirror, strength: SHADER_STRENGTH.vivid, pointer: rest, params: paramsOf(shader, params),
  }, target) : "wait";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "display:block;width:100%;height:100%";
  return {
    canvas,
    ready: new Promise((resolve) => {
      const probe = document.createElement("canvas").getContext("2d")!;
      probe.canvas.width = probe.canvas.height = 1;
      const look = () => {
        const result = gone ? "failed" : draw(probe, {});
        if (result === "wait") requestAnimationFrame(look);
        else resolve(result === "done");
      };
      look();
    }),
    resize(w, h) {
      if (w === width && h === height) return;
      width = Math.max(1, w);
      height = Math.max(1, h);
      const budget = matchMedia("(pointer: coarse)").matches ? SHADER_LIMITS.pixels.phone : SHADER_LIMITS.pixels.desktop;
      // Without a graphics chip a picture in full detail would take longer than the effect.
      density = densityFor(width, height, shader.kind === "field" || !painter.fast ? 1 : Math.min(devicePixelRatio || 1, SHADER_LIMITS.density), budget);
      canvas.width = Math.max(1, Math.round(width * density));
      canvas.height = Math.max(1, Math.round(height * density));
    },
    color(host, palette) { return (colors = readPalette(host, palette)).dark; },
    paint(params, { mirror, time } = {}) { draw(context, params, mirror, time); },
    dispose() {
      if (gone) return;
      gone = true;
      canvas.remove();
      lease.giveBack();
    },
  };
}
