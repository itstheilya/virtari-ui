/* Generated from packages/shaders-core/src. Do not edit. */
import type { ShaderInputKind } from "./types";

/*
 * What a finger, a pointer or a scroll does to a shader. The web and React
 * Native feed in raw events and run the same springs, so both feel the same.
 * The functions change the state in place. They are worklets: no outside state.
 */

type Three = [number, number, number];

export interface ShaderInputState {
  /** Where the finger is, 0 to 1 in the box, and whether it is there. */
  aim: Three;
  /** The same, eased. This is `u_pointer`. */
  place: Three;
  /** Eased speed of the finger in boxes per second, -1 to 1 on each axis. */
  velocity: [number, number];
  /** 0 to 1 while pressed. A spring, so it passes 1 for a moment and swings after release. */
  hold: number;
  holdSpeed: number;
  pressed: boolean;
  /** Six points on a chain behind the finger, nearest first, each with its strength. */
  trail: Three[];
  /** The last four presses: place, then seconds since. A negative age is an empty place. */
  taps: Three[];
  nextTap: number;
  /** How far the box has passed through the screen, 0 to 1, and the eased scroll speed, -1 to 1. */
  scroll: [number, number];
  scrollAim: number;
  scrolled: number;
}

const TAP_LIFE = 3;
/** Pixels per second of scrolling that count as full speed. */
const FAST_SCROLL = 2400;

export function createInput(): ShaderInputState {
  "worklet";
  return {
    aim: [0.5, 0.5, 0], place: [0.5, 0.5, 0], velocity: [0, 0], hold: 0, holdSpeed: 0, pressed: false,
    trail: [0, 1, 2, 3, 4, 5].map(() => [0.5, 0.5, 0] as Three), taps: [0, 1, 2, 3].map(() => [0.5, 0.5, -1] as Three), nextTap: 0,
    scroll: [0.5, 0], scrollAim: 0.5, scrolled: 0,
  };
}

/** The finger or pointer is at this place. When it arrives, nothing flies in from its last place. */
export function moveInput(state: ShaderInputState, x: number, y: number): void {
  "worklet";
  if (state.aim[2] === 0 && state.place[2] < 0.05) {
    state.place = [x, y, state.place[2]];
    state.trail = state.trail.map((point) => [x, y, point[2]] as Three);
  }
  state.aim = [x, y, 1];
}

export function pressInput(state: ShaderInputState, x: number, y: number): void {
  "worklet";
  moveInput(state, x, y);
  state.pressed = true;
  const taps = state.taps.slice();
  taps[state.nextTap] = [x, y, 0];
  state.taps = taps;
  state.nextTap = (state.nextTap + 1) % taps.length;
}

/** `gone` when the finger or pointer has also left the box. */
export function releaseInput(state: ShaderInputState, gone: boolean): void {
  "worklet";
  state.pressed = false;
  if (gone) state.aim = [state.aim[0], state.aim[1], 0];
}

/** `place` is 0 when the box enters the screen from below and 1 when it has left at the top. `moved` is pixels since the last call. */
export function scrollInput(state: ShaderInputState, place: number, moved: number): void {
  "worklet";
  state.scrollAim = Math.min(1, Math.max(0, place));
  state.scrolled += moved;
}

/** Puts the box at a scroll place at once, for the first frame and for still pictures. */
export function placeInput(state: ShaderInputState, place: number): void {
  "worklet";
  state.scrollAim = Math.min(1, Math.max(0, place));
  state.scroll = [state.scrollAim, 0];
  state.scrolled = 0;
}

/** Moves everything on by `seconds`. Returns true while something still moves. */
export function stepInput(state: ShaderInputState, seconds: number): boolean {
  "worklet";
  const dt = Math.min(0.1, Math.max(0.001, seconds));
  const toward = (from: number, to: number, time: number) => from + (to - from) * (1 - Math.exp(-dt / time));
  const before = state.place, aim = state.aim;
  const place: Three = [toward(before[0], aim[0], 0.07), toward(before[1], aim[1], 0.07), toward(before[2], aim[2], aim[2] ? 0.12 : 0.35)];
  state.place = place;

  const speed = (now: number, then: number) => Math.min(1, Math.max(-1, (now - then) / dt / 3));
  state.velocity = [toward(state.velocity[0], speed(place[0], before[0]), 0.09), toward(state.velocity[1], speed(place[1], before[1]), 0.09)];

  // Steps short enough for the spring to stay stable when frames come late.
  for (let left = dt; left > 0; left -= 0.016) {
    const step = Math.min(left, 0.016);
    state.holdSpeed += (320 * ((state.pressed ? 1 : 0) - state.hold) - 16 * state.holdSpeed) * step;
    state.hold += state.holdSpeed * step;
  }

  let lead = place;
  let spread = 0;
  state.trail = state.trail.map((point) => {
    const next: Three = [toward(point[0], lead[0], 0.06), toward(point[1], lead[1], 0.06), toward(point[2], lead[2], 0.06)];
    spread = Math.max(spread, Math.abs(next[0] - lead[0]), Math.abs(next[1] - lead[1]), Math.abs(next[2] - lead[2]));
    lead = next;
    return next;
  });

  let ringing = false;
  state.taps = state.taps.map((tap) => {
    if (tap[2] < 0) return tap;
    const age = tap[2] + dt;
    ringing = ringing || age < TAP_LIFE;
    return [tap[0], tap[1], age < TAP_LIFE ? age : -1] as Three;
  });

  const rush = Math.min(1, Math.max(-1, state.scrolled / dt / FAST_SCROLL));
  state.scrolled = 0;
  state.scroll = [toward(state.scroll[0], state.scrollAim, 0.08), toward(state.scroll[1], rush, Math.abs(rush) > Math.abs(state.scroll[1]) ? 0.06 : 0.28)];

  const moving = ringing || spread > 0.002 || Math.abs(place[0] - aim[0]) > 0.001 || Math.abs(place[1] - aim[1]) > 0.001 || Math.abs(place[2] - aim[2]) > 0.004
    || Math.abs(state.velocity[0]) > 0.004 || Math.abs(state.velocity[1]) > 0.004 || Math.abs(state.hold - (state.pressed ? 1 : 0)) > 0.003 || Math.abs(state.holdSpeed) > 0.03
    || Math.abs(state.scroll[0] - state.scrollAim) > 0.0005 || Math.abs(state.scroll[1]) > 0.004;
  if (!moving) {
    // The last frame is exactly the picture at rest, without a remainder of the springs.
    const end: Three = [aim[0], aim[1], aim[2]];
    state.place = end;
    state.trail = state.trail.map(() => end);
    state.velocity = [0, 0];
    state.hold = state.pressed ? 1 : 0;
    state.holdSpeed = 0;
    state.scroll = [state.scrollAim, 0];
  }
  return moving;
}

/** The uniforms a shader with these inputs reads, by name. */
export function inputUniforms(state: ShaderInputState, kinds: readonly ShaderInputKind[] = []): Record<string, number | number[]> {
  "worklet";
  const out: Record<string, number | number[]> = {};
  if (kinds.includes("pointer")) { out.u_velocity = state.velocity; out.u_hold = state.hold; }
  if (kinds.includes("trail")) state.trail.forEach((point, index) => { out[`u_trail${index + 1}`] = point; });
  if (kinds.includes("taps")) state.taps.forEach((tap, index) => { out[`u_tap${index + 1}`] = tap; });
  if (kinds.includes("scroll")) out.u_scroll = state.scroll;
  return out;
}
