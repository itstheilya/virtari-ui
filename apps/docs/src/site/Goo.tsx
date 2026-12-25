/** The one filter behind every liquid join on the page: shapes that come close flow into each other. */
export function GooFilter() {
  return (
    <svg className="goo-defs" aria-hidden="true" focusable="false">
      <filter id="site-goo" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="soft" />
        <feColorMatrix in="soft" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
      </filter>
    </svg>
  );
}
