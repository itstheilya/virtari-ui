/** Applies an opacity to any color this package produces: #rgb, #rrggbb, rgb(), rgba() or transparent. */
export function withAlpha(color: string, alpha: number): string {
  "worklet";
  if (color === "transparent") return color;
  if (color[0] === "#") {
    const hex = color.length === 4 ? color.slice(1).split("").map((c) => c + c).join("") : color.slice(1, 7);
    const n = parseInt(hex, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const parts = color.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return color;
  return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${Number(((parts[3] === undefined ? 1 : Number(parts[3])) * alpha).toFixed(3))})`;
}
