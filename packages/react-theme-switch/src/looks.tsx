import type { ReactNode } from "react";
import { Liquid } from "./liquid";

export type ThemeSwitchLook = "sky" | "pill" | "dial" | "morph" | "eclipse" | "horizon" | "bulb" | "coin" | "liquid";

/** The words on the track of the `liquid` look. */
export interface ThemeSwitchWords { light: ReactNode; dark: ReactNode }

/* Drawings only. The stylesheet moves the parts between the two states. */

const Icon = ({ children, className }: { children: ReactNode; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const RAYS = "M12 1.75v2M12 20.25v2M1.75 12h2M20.25 12h2M4.75 4.75l1.4 1.4M17.85 17.85l1.4 1.4M19.25 4.75l-1.4 1.4M6.15 17.85l-1.4 1.4";
const MOON = "M20.5 14.1A8.6 8.6 0 1 1 9.9 3.5a6.9 6.9 0 0 0 10.6 10.6Z";
const STAR = "M0-2.6Q.35-.35 2.6 0 .35.35 0 2.6-.35.35-2.6 0-.35-.35 0-2.6Z";

function Sky({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 72 36" aria-hidden="true">
      <clipPath id={`${id}t`}><rect width="72" height="36" rx="18" /></clipPath>
      <clipPath id={`${id}k`}><circle cx="18" cy="18" r="14" /></clipPath>
      <g clipPath={`url(#${id}t)`}>
        <rect width="72" height="36" fill="var(--_day)" />
        <rect className="vds-ts-night" width="72" height="36" fill="var(--_night)" />
        <g className="vds-ts-stars" fill="var(--_star)">
          {[[13, 10, 1], [24, 19, 0.6], [11, 25, 0.7], [32, 9, 0.75], [34, 27, 0.9]].map(([x, y, scale]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}><path d={STAR} /></g>
          ))}
        </g>
        <g className="vds-ts-knob">
          <circle cx="18" cy="18" r="30" fill="var(--_glow)" opacity=".1" />
          <circle cx="18" cy="18" r="22" fill="var(--_glow)" opacity=".14" />
        </g>
        <g className="vds-ts-clouds" fill="var(--_cloud)">
          <path opacity=".5" d="M30 36a7 7 0 0 1 9-7 8 8 0 0 1 13-5 9 9 0 0 1 15-7 9 9 0 0 1 9-3v22Z" />
          <path d="M26 38a7 7 0 0 1 11-4 8 8 0 0 1 13-4 9 9 0 0 1 14-6 9 9 0 0 1 12-3v17Z" />
        </g>
        <g className="vds-ts-knob">
          <circle cx="18" cy="18" r="14" fill="var(--_sun)" />
          <g clipPath={`url(#${id}k)`}>
            <g className="vds-ts-moon">
              <circle cx="18" cy="18" r="14.5" fill="var(--_moon)" />
              <g fill="var(--_crater)"><circle cx="13.5" cy="20" r="3.6" /><circle cx="22.5" cy="12" r="2.4" /><circle cx="23" cy="23.5" r="1.8" /></g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Sun to moon: a disc grows, a second disc bites into it and the rays go in. */
function MorphParts({ id }: { id: string }) {
  return (
    <>
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none" /><circle className="vds-ts-bite" cx="17" cy="7" r="8" fill="#000" stroke="none" /></mask>
      <g mask={`url(#${id}m)`}><circle className="vds-ts-disc" cx="12" cy="12" r="9" fill="currentColor" stroke="none" /></g>
      <path className="vds-ts-rays" d={RAYS} />
    </>
  );
}

const Morph = ({ id }: { id: string }) => <Icon><MorphParts id={id} /></Icon>;

function Eclipse({ id }: { id: string }) {
  return (
    <Icon>
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none" /><circle className="vds-ts-shadow" cx="12" cy="12" r="6.4" fill="#000" stroke="none" /></mask>
      <circle className="vds-ts-corona" cx="12" cy="12" r="11.5" fill="currentColor" stroke="none" />
      <g mask={`url(#${id}m)`}><circle cx="12" cy="12" r="8.4" fill="currentColor" stroke="none" /></g>
    </Icon>
  );
}

function Horizon({ id }: { id: string }) {
  return (
    <Icon>
      <clipPath id={`${id}c`}><rect x="-4" y="-6" width="32" height="23" /></clipPath>
      <g clipPath={`url(#${id}c)`}>
        <g className="vds-ts-sun"><circle cx="12" cy="13" r="4" fill="currentColor" /><path d="M12 4v1.5M3 13h1.5M19.5 13H21M5.6 6.6l1.1 1.1M18.4 6.6l-1.1 1.1" /></g>
        <g className="vds-ts-rise"><path d="M17.6 11.4A6 6 0 1 1 10.6 4a4.8 4.8 0 0 0 7 7.4Z" fill="currentColor" /></g>
      </g>
      <path d="M2.5 20h19" />
    </Icon>
  );
}

function Bulb() {
  return (
    <Icon>
      <path className="vds-ts-rays" d="M12 1v1.5M3.5 4.5l1.1 1.1M20.5 4.5l-1.1 1.1M1 12h1.5M21.5 12H23" />
      <path className="vds-ts-light" d="M9 16.5a6 6 0 1 1 6 0V18H9Z" fill="currentColor" stroke="none" />
      <path d="M9 16.5a6 6 0 1 1 6 0V18H9ZM9.75 21.25h4.5" />
    </Icon>
  );
}

function Coin() {
  return (
    <span className="vds-ts-coin">
      <Icon className="vds-ts-heads"><circle cx="12" cy="12" r="4.25" fill="currentColor" /><path d={RAYS} /></Icon>
      <Icon className="vds-ts-tails"><path d={MOON} fill="currentColor" /></Icon>
    </span>
  );
}

function Pill({ id }: { id: string }) {
  return <span className="vds-ts-pill"><Morph id={id} /></span>;
}

/** The day and night window of a watch: one wheel under a small arch. */
function Dial({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 60 36" aria-hidden="true">
      <clipPath id={`${id}t`}><rect width="60" height="36" rx="18" /></clipPath>
      <g clipPath={`url(#${id}t)`}>
        <rect width="60" height="36" fill="var(--_day)" />
        <rect className="vds-ts-night" width="60" height="36" fill="var(--_night)" />
        <g className="vds-ts-wheel">
          <g fill="var(--_sun)"><circle cx="30" cy="16" r="7" /><path d="M30 4v2.5M20.2 8.2l1.8 1.8M39.8 8.2 38 10M17 17h2.5M43 17h-2.5" stroke="var(--_sun)" strokeWidth="2" strokeLinecap="round" /></g>
          <g transform="rotate(180 30 40)">
            <path d="M36.5 18.4A8 8 0 1 1 28 8.2a6.4 6.4 0 0 0 8.500 10.200Z" fill="var(--_moon)" />
            <g fill="var(--_star)"><path transform="translate(14 17) scale(.8)" d={STAR} /><path transform="translate(44 11)" d={STAR} /><path transform="translate(47 20) scale(.6)" d={STAR} /></g>
          </g>
        </g>
        <path d="M0 36V31Q15 25 30 28T60 28v8Z" fill="var(--_cloud)" className="vds-ts-ground" />
      </g>
    </svg>
  );
}

export const LOOKS: Record<ThemeSwitchLook, { track?: boolean; Art: (props: { id: string; words: ThemeSwitchWords }) => ReactNode }> = {
  sky: { track: true, Art: Sky },
  pill: { track: true, Art: Pill },
  dial: { track: true, Art: Dial },
  liquid: { track: true, Art: ({ id, words }) => <Liquid id={id} {...words}><MorphParts id={id} /></Liquid> },
  morph: { Art: Morph },
  eclipse: { Art: Eclipse },
  horizon: { Art: Horizon },
  bulb: { Art: Bulb },
  coin: { Art: Coin },
};
