/*
 * "Virtari Slate": one gray at hue 265, from the color system decision of the UX
 * review. Only used while packages/tokens does not define --vds-neutral-hue.
 */
const steps = {
  light: "#FBFCFD #F5F7FA #ECEEF3 #E3E6EC #D9DCE3 #CDD1D9 #BCC1CA #A4A9B4 #747A87 #666C78 #4E535D #13161D",
  dark: "#0F1115 #16181D #1E2025 #25282D #2C2F35 #363940 #43464E #545861 #676C75 #777C86 #B4B7BF #E9EBEF",
  "dark-oled": "#000000 #090B0F #14161B #1E2026 #272A30 #32353C #40444B #53575F #666A74 #777C86 #B4B7BF #ECEEF3",
};
const roles = {
  bg: 1, bgSubtle: 2, bgMuted: 3, bgDisabled: 3, bgInverse: 12, bgEmphasis: 12, onEmphasis: 1,
  surfaceContainerLow: 2, surfaceContainer: 3, surfaceContainerHigh: 4, surfaceField: 3, onSurfaceVariant: 11,
  surface: 1, surfaceSunken: 3, surfaceRaised: 2, surfaceOverlay: 2, surfaceHover: 3, surfaceActive: 4, surfaceInverse: 12,
  text: 12, textMuted: 11, textSubtle: 11, textPlaceholder: 11, textDisabled: 9, textInverse: 1, textSelection: 12, selectionText: 12,
  icon: 12, iconMuted: 11, iconSubtle: 11, iconDisabled: 9, iconInverse: 1,
  border: 7, borderDefault: 7, borderMuted: 6, borderSubtle: 6, borderStrong: 8, borderDisabled: 5, borderInput: 7, borderInputHover: 8, borderInteractive: 10,
  ringOffset: 1, skeleton: 3, skeletonShimmer: 4, secondary: 10, neutralSolid: 10, neutralSolidHover: 11, neutralBg: 3, neutralText: 11,
};
export function applySlate(colors, palettes) {
  for (const [scheme, text] of Object.entries(steps)) {
    const scale = text.toLowerCase().split(" ");
    scale.forEach((hex, i) => { palettes[scheme].neutral[i + 1] = hex; });
    const ink = scheme === "light" ? "0, 0, 0" : "255, 255, 255";
    palettes[scheme].neutral.a9 = `rgba(${ink}, 0.447)`;
    for (const [role, step] of Object.entries(roles)) colors[scheme][role] = scale[step - 1];
  }
}
