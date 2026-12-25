import { Dimensions, Keyboard, View } from "react-native";
import { act } from "@virtari-packages/native-test";

type Listener = (event: unknown) => void;

/** Sets the window and the screen, as a turn of the device or a resized split view does. */
export async function setWindow(width: number, height: number, fontScale = 1, screen = { width, height }) {
  await act(async () => {
    Dimensions.set({ window: { width, height, scale: 2, fontScale }, screen: { ...screen, scale: 2, fontScale } });
  });
}

/** The test renderer never answers a measurement. This answers every view with one box, in window coordinates. */
export function measureAs(box: { x?: number; y?: number; width: number; height: number }) {
  const answer = (callback: (x: number, y: number, width: number, height: number) => void) => callback(box.x ?? 0, box.y ?? 0, box.width, box.height);
  return jest.spyOn(View.prototype, "measureInWindow").mockImplementation(answer as never);
}

/** Catches the keyboard listeners, so a test can send the events a device would. */
export function keyboardEvents() {
  const listeners: Record<string, Listener[]> = {};
  const spy = jest.spyOn(Keyboard, "addListener").mockImplementation(((name: string, listener: Listener) => {
    (listeners[name] ??= []).push(listener);
    return { remove: () => { listeners[name] = (listeners[name] ?? []).filter((one) => one !== listener); if (!listeners[name].length) delete listeners[name]; } };
  }) as never);
  const send = (name: string, frame?: { screenY: number; height: number; width: number }) =>
    act(async () => { [...(listeners[name] ?? [])].forEach((listener) => listener({ endCoordinates: { screenX: 0, ...frame }, duration: 0 })); });
  return { listeners, send, restore: () => spy.mockRestore() };
}
