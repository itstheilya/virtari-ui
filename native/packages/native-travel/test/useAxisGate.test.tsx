import { Text } from "react-native";
import { act, render } from "@virtari-packages/native-test";
import { GestureStateManager } from "react-native-gesture-handler";
import { useAxisGate, type AxisGateOptions } from "../src";

jest.mock("react-native-gesture-handler", () => ({ ...jest.requireActual("react-native-gesture-handler"), GestureStateManager: { fail: jest.fn(), activate: jest.fn() } }));

let gate: ReturnType<typeof useAxisGate>;
function Part(options: AxisGateOptions) { gate = useAxisGate(options); return <Text>part</Text>; }
const at = (x: number, y: number, id = 1, numberOfTouches = 1) => ({ handlerTag: 7, numberOfTouches, changedTouches: [{ id, x, y, absoluteX: x, absoluteY: y }] });
/** Lands at 0, 0 and goes through the points given. */
async function finger(options: AxisGateOptions, ...points: [number, number][]) {
  jest.clearAllMocks();
  await render(<Part {...options} />);
  await act(async () => { gate.onTouchesDown(at(0, 0)); for (const [x, y] of points) gate.onTouchesMove(at(x, y)); });
  return [jest.mocked(GestureStateManager.activate).mock.calls.length, jest.mocked(GestureStateManager.fail).mock.calls.length];
}

test("a finger that wanders less than the slop decides nothing: it may still be a press", async () => {
  expect(await finger({}, [3, 2], [-6, 5])).toEqual([0, 0]);
});

test("a slanted scroll is given to the page, though it passes the slop sideways too", async () => {
  expect(await finger({}, [9, 14])).toEqual([0, 1]);
  expect(await finger({ vertical: true }, [14, 9])).toEqual([0, 1]);
});

test("a fast slanted drag along the axis is taken at once", async () => {
  expect(await finger({}, [30, 14])).toEqual([1, 0]);
  expect(await finger({ vertical: true }, [14, -30])).toEqual([1, 0]);
});

test("it is asked once: what was given up is not taken later, and another finger does not start it over", async () => {
  expect(await finger({}, [2, 12], [60, 12])).toEqual([0, 1]);
  await act(async () => { gate.onTouchesDown(at(0, 0, 2, 2)); gate.onTouchesMove(at(80, 0, 2, 2)); });
  expect(GestureStateManager.activate).not.toHaveBeenCalled();
});
