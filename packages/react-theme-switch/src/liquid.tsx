import type { ReactNode } from "react";

/**
 * A plain track that says which theme is on, and a clear glass bubble, taller
 * than the track, that holds the sun or the moon.
 *
 * The glass is a drawing, so it looks the same in every browser: the track is
 * cut out under the bubble and drawn again inside it, a little smaller about the
 * bubble's middle, which is what a lens shows. The bubble, the cut and the small
 * track move on one spring, so they stay in place against each other.
 */
const WIDTH = 82, HEIGHT = 46;
const TRACK = { x: 6.5, y: 10.5, width: 69, height: 25, rx: 12.5 };
const BUBBLE = { width: 37, height: HEIGHT, rx: 18.5 };
/** What is seen through the bubble, against its real size. */
const ZOOM = 0.8;

const middle = BUBBLE.width / 2;

export function Liquid({ id, light, dark, children }: { id: string; light: ReactNode; dark: ReactNode; children: ReactNode }) {
  const track = (
    <>
      <rect {...TRACK} fill={`url(#${id}d)`} />
      <rect className="vds-ts-night" {...TRACK} fill={`url(#${id}n)`} />
    </>
  );
  const words = (
    <g className="vds-ts-words" fill="var(--_word)" textAnchor="middle" dominantBaseline="central">
      <text className="vds-ts-day-word" x="54" y="23.500">{light}</text>
      <text className="vds-ts-night-word" x="28" y="23.500">{dark}</text>
    </g>
  );
  const shade = (name: string, from: string, to: string) => (
    <linearGradient id={`${id}${name}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
  );
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <defs>
        {shade("d", "var(--_day-top)", "var(--_day-end)")}
        {shade("n", "var(--_night-top)", "var(--_night-end)")}
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--_glare)" stopOpacity=".5" /><stop offset=".26" stopColor="var(--_glare)" stopOpacity=".08" />
          <stop offset=".72" stopColor="var(--_glare)" stopOpacity=".1" /><stop offset="1" stopColor="var(--_glare)" stopOpacity=".8" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--_rim)" /><stop offset=".45" stopColor="var(--_rim)" stopOpacity=".3" /><stop offset="1" stopColor="var(--_rim)" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--_glare)" /><stop offset=".4" stopColor="var(--_glare)" stopOpacity=".2" /><stop offset="1" stopColor="var(--_glare)" stopOpacity=".9" />
        </linearGradient>
        <radialGradient id={`${id}s`}><stop stopColor="#000" stopOpacity=".16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}b`}><rect {...BUBBLE} /></clipPath>
        <mask id={`${id}h`} maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
          <rect width={WIDTH} height={HEIGHT} fill="#fff" />
          <rect className="vds-ts-bubble" {...BUBBLE} fill="#000" />
        </mask>
      </defs>
      <ellipse className="vds-ts-cast" cx="41" cy="37" rx="41" ry="16" fill={`url(#${id}s)`} />
      <g mask={`url(#${id}h)`}>{track}{words}</g>
      <g className="vds-ts-bubble">
        <g clipPath={`url(#${id}b)`}>
          <rect {...BUBBLE} fill={`url(#${id}g)`} />
          <g className="vds-ts-seen">
            <g transform={`translate(${middle} ${HEIGHT / 2}) scale(${ZOOM}) translate(${-WIDTH / 2} ${-HEIGHT / 2})`}>{track}{words}</g>
          </g>
        </g>
        <rect x=".35" y=".35" width={BUBBLE.width - 0.7} height={BUBBLE.height - 0.7} rx={BUBBLE.rx - 0.35} fill="none" stroke={`url(#${id}r)`} strokeWidth=".7" />
        <rect x="1.3" y="1.3" width={BUBBLE.width - 2.6} height={BUBBLE.height - 2.6} rx={BUBBLE.rx - 1.3} fill="none" stroke={`url(#${id}l)`} strokeWidth="1.2" />
        <g transform="translate(10.5 15) scale(.667)" color="var(--_icon)" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{children}</g>
      </g>
    </svg>
  );
}
