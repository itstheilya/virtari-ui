/*
 * The drop of clear glass a selection or a knob becomes while it is up. It is drawn above the labels by the
 * mode's lens, grows by the kit's amounts as it lifts, and is gone at rest. The sizes follow
 * Liquid Glass UI (MIT, Copyright (c) 2026 Bilal Abdullah Gürşen). See THIRD_PARTY_NOTICES.md.
 */
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { directionProps, useGlassLens, useTheme, type GlassLens, type Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";
import type { Travel } from "./useTravel";

/** How much larger the lifted drop is than the shape at rest: a share of its size, and points on top. */
export interface DropGrowth { x: number; y: number; points?: number }

/** A selection among labels: 12 % wider and 35 % taller. */
export const DROP_TRACK: DropGrowth = { x: 0.12, y: 0.35 };
/** The selection of a bar: 16 points wider and taller. */
export const DROP_BAR: DropGrowth = { x: 0, y: 0, points: 16 };
/** The selection at rest on a track or a bar of glass: a soft darker pill, without a shadow. */
export const glassPill = (theme: Theme) => withAlpha(theme.color.black, theme.isDark ? 0.34 : 0.075);

/** Room a lifted drop needs past a shape `height` tall, for a parent that clips. */
export function dropRoom(height: number, growth: DropGrowth = DROP_TRACK) {
  const past = Math.ceil((height * growth.y + (growth.points ?? 0)) / 2 * 1.15);
  return { x: 8, top: past + 4, bottom: past + 20 };
}

const hidden = { "aria-hidden": true, importantForAccessibility: "no-hide-descendants", accessibilityElementsHidden: true, pointerEvents: "none" } as const;

export interface GlassDropProps {
  /** 0 at rest, 1 lifted. */
  lift: SharedValue<number>;
  /** Corner radius of the shape at rest. */
  radius: number;
  /** Size of the shape at rest. */
  width: number;
  height: number;
  growth: DropGrowth;
  /** Share the drop lengthens by with its own speed, as a slider's thumb does. */
  stretch?: SharedValue<number>;
  vertical?: boolean;
  /** How large the glass shows what lies under it. Below 1 a whole track fits into it, with the page around. */
  zoom?: number;
}

/**
 * The drop over a knob. Put it after the knob in the box that moves with it, and fade the knob out as `lift` rises.
 * Renders nothing where the mode has no lens: ask `useGlassLens()` before changing the knob.
 */
export function GlassDrop(props: GlassDropProps) {
  const Lens = useGlassLens();
  return Lens ? <KnobDrop {...props} Lens={Lens} /> : null;
}

function KnobDrop({ Lens, lift, radius, width, height, growth, stretch, vertical = false, zoom }: GlassDropProps & { Lens: GlassLens }) {
  const { isDark } = useTheme();
  const wide = width * (1 + growth.x) + (growth.points ?? 0), tall = height * (1 + growth.y) + (growth.points ?? 0);
  // Laid out at its lifted size, so the glass is drawn at full size when it is clear. The lens shows nothing at rest
  // by itself: an opacity here would stop the system's glass from being drawn at all.
  const box = useAnimatedStyle(() => {
    const up = lift.value;
    const p = Math.max(0, Math.min(1.15, up)), give = stretch ? stretch.value : 0;
    const long = 1 + give, thin = 1 - give * 0.45;
    return {
      transform: [
        { scaleX: ((width + (wide - width) * p) / wide) * (vertical ? thin : long) },
        { scaleY: ((height + (tall - height) * p) / tall) * (vertical ? long : thin) },
      ],
    };
  });
  const lifted = Math.min(radius * (tall / height), wide / 2, tall / 2);
  return (
    <Animated.View {...hidden} style={[styles.absolute, { left: (width - wide) / 2, top: (height - tall) / 2, width: wide, height: tall }, box]}>
      <Lens lift={lift} dark={isDark} radius={lifted} zoom={zoom} style={[StyleSheet.absoluteFill, { borderRadius: lifted }]} />
    </Animated.View>
  );
}

export interface TravelDropProps {
  /** What `useTravel` returned. */
  travel: Travel;
  /** Corner radius of the selection at rest. */
  radius: number;
  /** Default `DROP_TRACK`. */
  growth?: DropGrowth;
}

/**
 * The drop a travelling selection becomes. Make it the last child of the track that holds the items, so it lies
 * above the labels. Renders nothing where the mode has no lens or the selection does not take it.
 */
export function TravelDrop({ travel, radius, growth = DROP_TRACK }: TravelDropProps) {
  const Lens = useGlassLens();
  return Lens && travel.lensed ? <Following travel={travel} radius={radius} growth={growth} Lens={Lens} /> : null;
}

function Following({ travel, radius, growth, Lens }: Required<TravelDropProps> & { Lens: GlassLens }) {
  const { isDark } = useTheme();
  const { lift, shape } = travel;
  const box = useAnimatedStyle(() => {
    const up = lift.value, w = shape.w.value, h = shape.h.value;
    if (!shape.shown.value || !w || !h) return { width: 0, height: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scaleX: 1 }, { scaleY: 1 }] };
    const p = Math.max(0, Math.min(1.15, up)), points = (growth.points ?? 0) * p;
    const wide = w * (1 + growth.x * p) + points, tall = h * (1 + growth.y * p) + points;
    const along = 1 + shape.flex.value, across = 1 / Math.sqrt(along), back = -shape.lean.value * 0.4;
    return {
      width: wide,
      height: tall,
      transform: [
        { translateX: shape.x.value - wide / 2 + (shape.vertical ? 0 : back * w) },
        { translateY: shape.y.value - tall / 2 + (shape.vertical ? back * h : 0) },
        { scaleX: shape.vertical ? across : along },
        { scaleY: shape.vertical ? along : across },
      ],
    };
  });
  // The corners grow with the glass. A pill stays one, because the lens rounds no further than half its side.
  const lifted = radius * (1 + growth.y);
  return (
    <View {...hidden} {...directionProps("ltr")} style={[StyleSheet.absoluteFill, PHYSICAL]}>
      <Animated.View style={[styles.absolute, styles.origin, box]}>
        <Lens lift={lift} dark={isDark} radius={lifted} style={[StyleSheet.absoluteFill, { borderRadius: lifted }]} />
      </Animated.View>
    </View>
  );
}

/* Web takes the direction from the attribute and rejects the style. */
const PHYSICAL: ViewStyle | null = Platform.OS === "web" ? null : { direction: "ltr" };

const styles = StyleSheet.create({
  absolute: { position: "absolute" },
  origin: { left: 0, top: 0 },
});
