import { useContext, useEffect, useId, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withDelay } from "react-native-reanimated";
import Svg, { Circle, ClipPath, Defs, G, Path, Polygon, Polyline, Rect } from "react-native-svg";
import { useDirection, useReducedMotion, useTheme, type Theme } from "@virtari-packages/native-core";
import { springTo, type ViewRef } from "@virtari-packages/native-utils";
import { ErrorPageContext } from "./ErrorPage";
import { ART, ART_DELAY, type ArtStart, type ErrorPageKind } from "./ErrorPage.tokens";

export interface ErrorPageArtProps extends Omit<ViewProps, "ref" | "children"> {
  kind?: ErrorPageKind;
  /** Drawn width in points. The height follows. */
  width?: number;
  ref?: Ref<ViewRef>;
}

interface Pen { window: string; outline: string; line: string; primary: string; ink: string; danger: string; tape: string; stripe: string; corner: number }
type PictureProps = { pen: Pen; width: number; id: string };

const penOf = (theme: Theme): Pen => ({
  window: theme.color.surfaceContainerLow, outline: theme.color.borderStrong, line: theme.color.borderMuted,
  primary: theme.color.primarySolid, ink: theme.color.onPrimary, danger: theme.color.dangerSolid,
  tape: theme.color.warningSolid, stripe: theme.color.onWarning, corner: Math.min(theme.radius.card, ART.corner),
});

/* The crack, from the top edge of the window to its bottom edge. */
const CRACK = "126 20 110 54 130 78 106 108 118 140";

/** One sheet of the picture. With `from`, it starts there and springs to where it is drawn. */
function Layer({ width, from, children }: { width: number; from?: ArtStart; children: ReactNode }) {
  const [columns, rows] = ART.grid;
  const reduced = useReducedMotion();
  const still = reduced || !from;
  const at = useSharedValue(still ? 1 : 0);
  const unit = width / columns;
  const x = (from?.x ?? 0) * unit, y = (from?.y ?? 0) * unit, turn = from?.turn ?? 0;
  useEffect(() => {
    at.value = still ? 1 : withDelay(ART_DELAY, springTo(1, "gel"), ReduceMotion.Never);
  }, [still, at]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - at.value) * x }, { translateY: (1 - at.value) * y }, { rotate: `${(1 - at.value) * turn}deg` }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, move]}>
      <Svg width={width} height={rows * unit} viewBox={`0 0 ${columns} ${rows}`} style={styles.open}>{children}</Svg>
    </Animated.View>
  );
}

const Window = ({ pen, x = 40, y = 20, width = 160, height = 120 }: { pen: Pen; x?: number; y?: number; width?: number; height?: number }) => (
  <Rect x={x} y={y} width={width} height={height} rx={pen.corner} fill={pen.window} stroke={pen.outline} strokeWidth={ART.outline} />
);
const Dots = ({ pen }: { pen: Pen }) => <G fill={pen.line}>{[56, 66, 76].map((x) => <Circle key={x} cx={x} cy={36} r={3} />)}</G>;
const Lines = ({ pen, of }: { pen: Pen; of: readonly (readonly [x: number, y: number, width: number])[] }) => (
  <G fill={pen.line}>{of.map(([x, y, width]) => <Rect key={`${x} ${y}`} x={x} y={y} width={width} height={8} rx={4} />)}</G>
);

function Crash({ pen, width, id }: PictureProps) {
  const half = (side: "start" | "end") => (
    <>
      <Defs><ClipPath id={`${id}-${side}`}><Polygon points={`${side === "start" ? 20 : 220} 0 126 0 ${CRACK} 118 160 ${side === "start" ? 20 : 220} 160`} /></ClipPath></Defs>
      <G transform={side === "start" ? "rotate(-5 80 140) translate(-8 0)" : "rotate(7 160 140) translate(8 4)"}>
        <G clipPath={`url(#${id}-${side})`}><Window pen={pen} /><Dots pen={pen} /><Lines pen={pen} of={[[56, 58, 92], [56, 76, 124], [56, 94, 76], [56, 112, 104]]} /></G>
        <Polyline points={CRACK} fill="none" stroke={pen.outline} strokeWidth={ART.outline} strokeLinejoin="round" strokeLinecap="round" />
      </G>
    </>
  );
  return (
    <>
      <Layer width={width} from={{ x: 8, turn: 5 }}>{half("start")}</Layer>
      <Layer width={width} from={{ x: -8, y: -4, turn: -7 }}>{half("end")}</Layer>
      <Layer width={width} from={{ y: 14 }}><Path d="m116 6 9 3-6 8Z" fill={pen.danger} /><Path d="m134 -2 5 7-8 2Z" fill={pen.danger} /></Layer>
    </>
  );
}

function NotFound({ pen, width }: PictureProps) {
  const cells = [[56, 54], [104, 54], [152, 54], [56, 98], [152, 98]] as const;
  return (
    <>
      <Layer width={width}>
        <Window pen={pen} /><Dots pen={pen} />
        <G fill={pen.line}>{cells.map(([x, y]) => <Rect key={`${x} ${y}`} x={x} y={y} width={32} height={28} rx={6} />)}</G>
        <Rect x={104} y={98} width={32} height={28} rx={6} fill="none" stroke={pen.outline} strokeWidth={ART.outline} strokeDasharray="4 4" />
      </Layer>
      <Layer width={width} from={{ x: -86, y: -30 }}><Rect x={190} y={128} width={32} height={28} rx={6} fill={pen.primary} transform="rotate(16 206 142)" /></Layer>
    </>
  );
}

function Offline({ pen, width }: PictureProps) {
  const words = [[24, 50, 40], [24, 68, 24], [24, 86, 36], [24, 104, 20]] as const;
  return (
    <>
      <Layer width={width} from={{ x: 8 }}>
        <Window pen={pen} x={8} y={30} width={72} height={100} /><Lines pen={pen} of={words} />
        <Path d="M80 80h14" stroke={pen.outline} strokeWidth={3} />
        <Path d="M94 72a4 4 0 0 1 4-4h6v24h-6a4 4 0 0 1-4-4Z" fill={pen.primary} />
        <Path d="M104 75h7M104 85h7" stroke={pen.primary} strokeWidth={3} strokeLinecap="round" />
      </Layer>
      <Layer width={width} from={{ x: -14 }}>
        <Window pen={pen} x={160} y={30} width={72} height={100} /><Lines pen={pen} of={words.map(([x, y, length]) => [x + 152, y, length] as const)} />
        <Path d="M160 80h-14" stroke={pen.outline} strokeWidth={3} />
        <Path d="M146 72a4 4 0 0 0-4-4h-10v24h10a4 4 0 0 0 4-4Z" fill={pen.primary} />
      </Layer>
    </>
  );
}

function Forbidden({ pen, width }: PictureProps) {
  return (
    <>
      <Layer width={width}>
        <Window pen={pen} /><Dots pen={pen} />
        <Lines pen={pen} of={[[56, 58, 24], [56, 76, 28], [56, 94, 20], [56, 112, 28], [160, 58, 24], [156, 76, 28], [164, 94, 20], [156, 112, 28]]} />
      </Layer>
      <Layer width={width} from={{ y: -10 }}><Path d="M108 82V70a12 12 0 0 1 24 0v12" fill="none" stroke={pen.primary} strokeWidth={6} /></Layer>
      <Layer width={width}><Rect x={98} y={80} width={44} height={36} rx={9} fill={pen.primary} /><Path d="M120 94v8" stroke={pen.ink} strokeWidth={5} strokeLinecap="round" /></Layer>
    </>
  );
}

function Maintenance({ pen, width, id }: PictureProps) {
  return (
    <>
      <Layer width={width}><Window pen={pen} /><Dots pen={pen} /><Lines pen={pen} of={[[56, 58, 92], [56, 112, 76]]} /></Layer>
      <Layer width={width} from={{ y: -12, turn: 8 }}>
        <Defs><ClipPath id={`${id}-tape`}><Rect x={24} y={74} width={192} height={24} rx={6} /></ClipPath></Defs>
        <G transform="rotate(-8 120 86)">
          <G clipPath={`url(#${id}-tape)`}>
            <Rect x={24} y={74} width={192} height={24} fill={pen.tape} />
            {Array.from({ length: 9 }, (_, step) => <Path key={step} fill={pen.stripe} d={`M${20 + step * 24} 98l14-24h12l-14 24Z`} />)}
          </G>
        </G>
      </Layer>
    </>
  );
}

const PICTURES: Record<ErrorPageKind, (props: PictureProps) => ReactNode> = {
  crash: Crash, "not-found": NotFound, offline: Offline, forbidden: Forbidden, maintenance: Maintenance,
};

/** A small window in the theme's own colors that shows what went wrong. Its parts move into place once. */
export function ErrorPageArt({ kind = "crash", width: given, style, ...props }: ErrorPageArtProps) {
  const theme = useTheme();
  const { fill } = useContext(ErrorPageContext);
  const mirrored = useDirection() === "rtl";
  const id = `error-page-${useId().replace(/[^\w-]/g, "")}`;
  const width = given ?? ART.width[fill];
  const Picture = PICTURES[kind];
  return (
    <View {...props} style={[{ width, height: (width * ART.grid[1]) / ART.grid[0], transform: [{ scaleX: mirrored ? -1 : 1 }] }, style]}>
      <Picture key={kind} pen={penOf(theme)} width={width} id={id} />
    </View>
  );
}

const styles = StyleSheet.create({ open: { overflow: "visible" } });
