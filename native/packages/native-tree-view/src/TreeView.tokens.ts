import type { Theme } from "@virtari-packages/native-core";

export const TREE = { indent: 20, chevron: 18, icon: 20, check: 16 } as const;

export const treePaint = ({ color, palette }: Theme, selected: boolean, pressed: boolean) => ({
  background: selected ? (pressed ? palette.primary.a4 : palette.primary.a3) : pressed ? color.active : "transparent",
  ink: selected ? color.primaryText : color.text,
  icon: selected ? color.primaryText : color.iconMuted,
});
