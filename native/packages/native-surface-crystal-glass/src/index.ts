import type { SurfaceMode } from "@virtari-packages/native-tokens";
import { liquidGlass, liquidShadows } from "@virtari-packages/native-surface-liquid-glass";
import { CrystalMaterial } from "./CrystalMaterial";

/**
 * Made to scroll on a phone. Moving selections, bars and overlays are live glass. Controls, fields, tracks and cards hold
 * still: they keep the page they last bent until it rests again (Android 13 and later), or are a tint with a shine and a lit rim.
 * Its shapes, inks, colors and lens are those of `liquidGlass`.
 */
export const crystalGlass: SurfaceMode = {
  ...liquidGlass,
  name: "crystal-glass",
  material: CrystalMaterial,
  table(scheme, n, plain) {
    const table = liquidGlass.table(scheme, n, plain);
    // No system draws a card of crystal glass, so its shadow is ours everywhere.
    return plain ? table : { ...table, surface: { ...table.surface, shadow: liquidShadows(scheme).surface } };
  },
};

export { CRYSTAL_SHINE, CrystalMaterial, crystalRim } from "./CrystalMaterial";
