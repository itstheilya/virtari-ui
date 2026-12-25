import { cn } from "@virtari-packages/utils";
import { useId, type ReactNode, type Ref, type SVGAttributes } from "react";

/** What went wrong. Each kind has its own picture of the same small window. */
export type ErrorPageKind = "crash" | "not-found" | "offline" | "forbidden" | "maintenance";

export interface ErrorPageArtProps extends Omit<SVGAttributes<SVGSVGElement>, "children" | "viewBox"> {
  kind?: ErrorPageKind;
  ref?: Ref<SVGSVGElement>;
}

/* The crack, from the top edge of the window to its bottom edge. */
const CRACK = "126 20 110 54 130 78 106 108 118 140";

const Window = ({ x = 40, y = 20, width = 160, height = 120 }: { x?: number; y?: number; width?: number; height?: number }) => (
  <rect className="vds-error-page-art-window" x={x} y={y} width={width} height={height} />
);
const Dots = ({ x = 56, y = 36 }: { x?: number; y?: number }) => (
  <g className="vds-error-page-art-line">
    {[0, 10, 20].map((step) => <circle key={step} cx={x + step} cy={y} r={3} />)}
  </g>
);
const Line = ({ x, y, width, tone = "line" }: { x: number; y: number; width: number; tone?: "line" | "danger" }) => (
  <rect className={`vds-error-page-art-${tone}`} x={x} y={y} width={width} height={8} rx={4} />
);

function Crash({ id }: { id: string }) {
  const page = <><Window /><Dots /><Line x={56} y={58} width={92} /><Line x={56} y={76} width={124} /><Line x={56} y={94} width={76} /><Line x={56} y={112} width={104} /></>;
  return (
    <>
      <clipPath id={`${id}-start`}><polygon points={`20 0 126 0 ${CRACK} 118 160 20 160`} /></clipPath>
      <clipPath id={`${id}-end`}><polygon points={`220 0 126 0 ${CRACK} 118 160 220 160`} /></clipPath>
      <g className="vds-error-page-art-piece" data-piece="start">
        <g transform="rotate(-5 80 140) translate(-8 0)">
          <g clipPath={`url(#${id}-start)`}>{page}</g>
          <polyline className="vds-error-page-art-edge" points={CRACK} />
        </g>
      </g>
      <g className="vds-error-page-art-piece" data-piece="end">
        <g transform="rotate(7 160 140) translate(8 4)">
          <g clipPath={`url(#${id}-end)`}>{page}</g>
          <polyline className="vds-error-page-art-edge" points={CRACK} />
        </g>
      </g>
      <g className="vds-error-page-art-piece" data-piece="shard">
        <path className="vds-error-page-art-danger" d="m116 6 9 3-6 8Z" />
        <path className="vds-error-page-art-danger" d="m134 -2 5 7-8 2Z" />
      </g>
    </>
  );
}

function NotFound() {
  const cells = [[56, 54], [104, 54], [152, 54], [56, 98], [152, 98]] as const;
  return (
    <>
      <Window /><Dots />
      {cells.map(([x, y]) => <rect key={`${x} ${y}`} className="vds-error-page-art-line" x={x} y={y} width={32} height={28} rx={6} />)}
      <rect className="vds-error-page-art-gap" x={104} y={98} width={32} height={28} rx={6} />
      <g className="vds-error-page-art-piece" data-piece="tile">
        <rect className="vds-error-page-art-primary" x={190} y={128} width={32} height={28} rx={6} transform="rotate(16 206 142)" />
      </g>
    </>
  );
}

function Offline() {
  return (
    <>
      <g className="vds-error-page-art-piece" data-piece="start">
        <Window x={8} y={30} width={72} height={100} />
        <Line x={24} y={50} width={40} /><Line x={24} y={68} width={24} /><Line x={24} y={86} width={36} /><Line x={24} y={104} width={20} />
        <path className="vds-error-page-art-cable" d="M80 80h14" />
        <path className="vds-error-page-art-primary" d="M94 72a4 4 0 0 1 4-4h6v24h-6a4 4 0 0 1-4-4Z" />
        <path className="vds-error-page-art-pin" d="M104 75h7M104 85h7" />
      </g>
      <g className="vds-error-page-art-piece" data-piece="end">
        <Window x={160} y={30} width={72} height={100} />
        <Line x={176} y={50} width={40} /><Line x={176} y={68} width={24} /><Line x={176} y={86} width={36} /><Line x={176} y={104} width={20} />
        <path className="vds-error-page-art-cable" d="M160 80h-14" />
        <path className="vds-error-page-art-primary" d="M146 72a4 4 0 0 0-4-4h-10v24h10a4 4 0 0 0 4-4Z" />
      </g>
    </>
  );
}

function Forbidden() {
  return (
    <>
      <Window /><Dots />
      <Line x={56} y={58} width={24} /><Line x={56} y={76} width={28} /><Line x={56} y={94} width={20} /><Line x={56} y={112} width={28} />
      <Line x={160} y={58} width={24} /><Line x={156} y={76} width={28} /><Line x={164} y={94} width={20} /><Line x={156} y={112} width={28} />
      <g className="vds-error-page-art-piece" data-piece="shackle">
        <path className="vds-error-page-art-shackle" d="M108 82V70a12 12 0 0 1 24 0v12" />
      </g>
      <rect className="vds-error-page-art-primary" x={98} y={80} width={44} height={36} rx={9} />
      <path className="vds-error-page-art-keyhole" d="M120 94v8" />
    </>
  );
}

function Maintenance({ id }: { id: string }) {
  return (
    <>
      <Window /><Dots />
      <Line x={56} y={58} width={92} /><Line x={56} y={112} width={76} />
      <clipPath id={`${id}-tape`}><rect x={24} y={74} width={192} height={24} rx={6} /></clipPath>
      <g className="vds-error-page-art-piece" data-piece="tape">
        <g transform="rotate(-8 120 86)" clipPath={`url(#${id}-tape)`}>
          <rect className="vds-error-page-art-tape" x={24} y={74} width={192} height={24} />
          {Array.from({ length: 9 }, (_, step) => <path key={step} className="vds-error-page-art-stripe" d={`M${20 + step * 24} 98l14-24h12l-14 24Z`} />)}
        </g>
      </g>
    </>
  );
}

const PICTURES: Record<ErrorPageKind, (props: { id: string }) => ReactNode> = {
  crash: Crash,
  "not-found": NotFound,
  offline: Offline,
  forbidden: Forbidden,
  maintenance: Maintenance,
};

/** A small window in the theme's own colors that shows what went wrong. Its parts move into place once. */
export function ErrorPageArt({ kind = "crash", className, ...props }: ErrorPageArtProps) {
  const id = `vds-error-page-${useId().replace(/[^\w-]/g, "")}`;
  const Picture = PICTURES[kind];
  return (
    <svg viewBox="0 0 240 160" aria-hidden="true" focusable="false" className={cn("vds-error-page-art", className)} data-kind={kind} {...props}>
      <Picture id={id} />
    </svg>
  );
}
