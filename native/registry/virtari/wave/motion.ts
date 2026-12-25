import { BURST_TIME, burstFront } from "../../lib/shaders-core/shaders/burst";
import { SURGE_TIME, surgeFront } from "../../lib/shaders-core/shaders/surge";

/** Milliseconds the old content leans towards the press before a band leaves, and how long the band lights up without that. */
const LEAN = 340, LIGHT = 90;
/** Of the box that keeps its place, for its border. */
const RIM = 3;

/** What one wave needs, in points of the box it crosses. */
export interface Course {
  /** 0 top, 1 bottom, 2 left, 3 right, 4 a front that leaves one place. */
  side: number;
  x: number;
  y: number;
  lean: boolean;
  /** One box, not the app. */
  box: boolean;
}

const ease = (x: number) => {
  "worklet";
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const waitOf = ({ side, lean }: Course) => {
  "worklet";
  return side === 4 ? 0 : lean ? LEAN : LIGHT;
};
export const timeOf = (course: Course) => waitOf(course) + (course.side === 4 ? BURST_TIME : SURGE_TIME);
export const isRing = (course: Course) => course.side === 4;

const progressOf = (course: Course, passed: number) => {
  "worklet";
  return Math.min(1, Math.max(0, (passed - waitOf(course)) / (course.side === 4 ? BURST_TIME : SURGE_TIME)));
};

/** Whether nothing is left of the old content after `passed` milliseconds. */
export function isOver(course: Course, passed: number, width: number, height: number, corner: number): boolean {
  "worklet";
  const progress = progressOf(course, passed);
  return course.side === 4 ? burstFront(progress, width, height, course.x, course.y, corner).gone : surgeFront(progress).gone;
}

/** The numbers of `burst`. The shader is turned over in a right-to-left page, so `x` is as well. */
export function ringParams(course: Course, passed: number, width: number, height: number, corner: number, mirror: boolean) {
  "worklet";
  return { progress: progressOf(course, passed), x: mirror ? 1 - course.x / width : course.x / width, y: course.y / height, corner };
}

const middleOf = (course: Course, width: number, height: number) => {
  "worklet";
  return course.side > 1 ? course.y / height : course.x / width;
};

/** The numbers of `surge`, whose sides are named by the line: start is the right side when the page is turned over. */
export function bandParams(course: Course, passed: number, width: number, height: number, mirror: boolean) {
  "worklet";
  const { side } = course, wait = waitOf(course), middle = middleOf(course, width, height);
  return {
    progress: progressOf(course, passed),
    side: side > 1 && mirror ? 5 - side : side,
    at: side < 2 && mirror ? 1 - middle : middle,
    light: 0.65 * ease(passed / wait) + 0.35 * ease((passed - wait) / 160),
  };
}

/** The uniforms of `bend`. */
export function bendUniforms(course: Course, passed: number, width: number, height: number, corner: number) {
  "worklet";
  const { side, x, y } = course, wait = waitOf(course), progress = progressOf(course, passed);
  const common = { size: [width, height], origin: [x, y], side, middle: middleOf(course, width, height), rim: course.box ? RIM : 0, corner: Math.min(corner, width / 2, height / 2) };
  if (side === 4) {
    const { left, top, right, bottom, round, soft, force, unit } = burstFront(progress, width, height, x, y, corner);
    return { ...common, front: 0, outline: [left, top, right, bottom], round1: round, soft, band: [90 * unit, 20 * unit * force, 9 * unit * force], lean: 0 };
  }
  const { at, soft } = surgeFront(progress), back = Math.max(0, 1 - Math.max(0, passed - wait) / 260);
  return { ...common, front: at, soft, outline: [0, 0, 0, 0], round1: 0, band: [1, 0, 0], lean: course.lean ? ease(passed / wait) * back * back : 0 };
}
