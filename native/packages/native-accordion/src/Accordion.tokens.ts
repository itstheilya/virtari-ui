import type { Intent, Theme } from "@virtari-packages/native-core";
import type { TextStep } from "@virtari-packages/native-text";

export type AccordionVariant = "plain" | "bordered" | "separated" | "filled" | "ghost" | "contained";
export type AccordionSize = "sm" | "md" | "lg";
export type AccordionColor = "neutral" | Exclude<Intent, "info">;

type Step = keyof Theme["space"];
export const ACCORDION_SIZES: Record<AccordionSize, { block: Step | null; title: TextStep; body: TextStep; icon: number }> = {
  sm: { block: 2.5, title: "2", body: "1", icon: 14 },
  md: { block: null, title: "2", body: "2", icon: 16 },
  lg: { block: 5, title: "3", body: "3", icon: 20 },
};

/** `block` is the padding at size md. `frame` is what is drawn around the group, `item` around each row. */
export const ACCORDION_VARIANTS: Record<AccordionVariant, { block: Step; inline: Step; gap: Step; divided: boolean }> = {
  plain: { block: 4, inline: 0, gap: 0, divided: true },
  bordered: { block: 3, inline: 4, gap: 0, divided: true },
  separated: { block: 3, inline: 4, gap: 2, divided: false },
  filled: { block: 3, inline: 4, gap: 2, divided: false },
  ghost: { block: 4, inline: 3, gap: 0, divided: false },
  contained: { block: 4, inline: 5, gap: 0, divided: true },
};

export function accordionPaint({ color }: Theme, name: AccordionColor) {
  if (name === "neutral") return { pressed: color.surfaceHover, ink: color.text, openIcon: color.text, accent: color.primarySolid };
  return { pressed: color[`${name}Bg`], ink: color[`${name}Text`], openIcon: color[`${name}Text`], accent: name === "warning" ? color.borderWarningStrong : color[`${name}Solid`] };
}
