import { createRef } from "react";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Carousel, CarouselSlide, type CarouselProps, type CarouselRef } from "../src";
import { landing, measureTrack, progressOf } from "../src/geometry";

const example = (props: Partial<CarouselProps>) => (
  <Carousel {...props}>{["A", "B", "C"].map((name) => <CarouselSlide key={name}>{name}</CarouselSlide>)}</Carousel>
);
afterEach(() => { jest.useRealTimers(); });

test("only the visible slide is read, and the buttons stop at the ends", async () => {
  const onSlideChange = jest.fn();
  await render(example({ navigation: true, onSlideChange }));
  expect(screen.getByRole("button", { name: "Previous slide", disabled: true })).toBeTruthy();
  expect(screen.queryByText("B", { includeHiddenElements: false })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Next slide" }));
  expect(onSlideChange).toHaveBeenLastCalledWith(1);
  expect(screen.getByText("B", { includeHiddenElements: false })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Next slide" }));
  expect(screen.getByRole("button", { name: "Next slide", disabled: true })).toBeTruthy();
});

test("the dots are one adjustable control", async () => {
  await render(example({ slideLabel: (slide, count) => `${slide} von ${count}` }));
  const dots = screen.getByRole("adjustable", { name: "Carousel" });
  expect(dots).toHaveAccessibilityValue({ now: 1, max: 3, text: "1 von 3" });
  await fireEvent(dots, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
  expect(screen.getByRole("adjustable")).toHaveAccessibilityValue({ now: 2 });
});

test("a loop goes on from the last slide, by ref too", async () => {
  const ref = createRef<CarouselRef>();
  await render(example({ loop: true, ref }));
  await act(async () => ref.current!.slidePrev());
  expect(ref.current!.activeIndex).toBe(2);
  await act(async () => ref.current!.slideNext());
  expect(ref.current!.activeIndex).toBe(0);
});

test("autoplay moves on, pauses, and does not start with reduced motion", async () => {
  jest.useFakeTimers();
  const onSlideChange = jest.fn();
  await render(example({ autoplay: { delay: 1000 }, onSlideChange }), { motion: "full" });
  await act(async () => { jest.advanceTimersByTime(1100); });
  expect(onSlideChange).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole("button", { name: "Pause" }));
  await act(async () => { jest.advanceTimersByTime(5000); });
  expect(onSlideChange).toHaveBeenCalledTimes(1);
  await screen.unmount();
  await render(example({ autoplay: true }));
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
});

test("a released track lands on the right slide", () => {
  const { track } = measureTrack({ room: 300, count: 4, perView: 1, gap: 0, centered: false, loop: false });
  const land = (offset: number, velocity: number, from = 0) => landing({ offset, from, velocity, track, reach: 1, flick: 250, commit: 0.35, thrown: 0.18 });
  expect(land(60, 0)).toBe(0);
  expect(land(120, 0)).toBe(1);
  expect(land(30, 800)).toBe(1);
  expect(land(200, -800)).toBe(0);
  expect(land(290, 4000)).toBe(1);
  expect(land(920, 500, 900)).toBe(3);
});

test("the last stop of several visible slides is flush with the end", () => {
  const { track } = measureTrack({ room: 300, count: 4, perView: 1.5, gap: 0, centered: false, loop: false });
  expect(track).toMatchObject({ maxIndex: 3, maxOffset: 500 });
  expect(progressOf(500, track)).toBe(3);
  expect(progressOf(200, track)).toBe(1);
});

test("a wide carousel shows as many slides as fit, and keeps its slide when the width changes", async () => {
  const ref = createRef<CarouselRef>();
  await render(example({ minSlideWidth: 200, ref }));
  let stage = screen.getByText("A").parent!;
  while (!stage.props.onLayout) stage = stage.parent!;
  const size = (width: number) => fireEvent(stage, "layout", { nativeEvent: { layout: { x: 0, y: 0, width, height: 200 } } });
  const read = () => ["A", "B", "C"].filter((name) => screen.queryByText(name, { includeHiddenElements: false }));
  await size(700);
  expect(read()).toEqual(["A", "B", "C"]);
  await size(320);
  expect(read()).toEqual(["A"]);
  await act(async () => ref.current!.slideTo(2));
  await size(500);
  expect(ref.current!.activeIndex).toBe(1);
  expect(read()).toEqual(["B", "C"]);
});
