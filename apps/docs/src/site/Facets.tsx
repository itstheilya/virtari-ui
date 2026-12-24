/** The backdrop every glass surface needs. Its planes use the two blades and the
 *  exact slope of the Virtari mark (45.36 across for every 103.76 down). */
const SLOPE = 45.36 / 103.76;

function blade(x: number, width: number, top: number, bottom: number, mirrored = false) {
  const shift = (bottom - top) * SLOPE * (mirrored ? 1 : -1);
  return `${x},${top} ${x + width},${top} ${x + width + shift},${bottom} ${x + shift},${bottom}`;
}

export function Facets({ className }: { className?: string }) {
  return (
    <svg className={["site-facets", className].filter(Boolean).join(" ")} viewBox="0 0 1600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        {["sky", "deep", "coral", "blue", "ice"].map(name => (
          <linearGradient key={name} id={`facet-${name}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: `var(--facet-${name}-a)` }} />
            <stop offset="1" style={{ stopColor: `var(--facet-${name}-b)` }} />
          </linearGradient>
        ))}
      </defs>
      <rect width="1600" height="760" fill="url(#facet-blue)" />
      <polygon points={blade(-120, 330, 0, 760, true)} fill="url(#facet-deep)" />
      <polygon points={blade(620, 250, 0, 760)} fill="url(#facet-sky)" />
      <polygon points={blade(870, 70, 0, 760)} fill="url(#facet-ice)" />
      <polygon points={blade(700, 300, 90, 760, true)} fill="url(#facet-deep)" />
      <polygon points={blade(1500, 250, 0, 760)} fill="url(#facet-coral)" />
      <polygon points={blade(1750, 260, 0, 760)} fill="url(#facet-sky)" />
      <polygon points={blade(1130, 120, 0, 470, true)} fill="url(#facet-ice)" />
    </svg>
  );
}
