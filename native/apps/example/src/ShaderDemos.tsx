import { Card } from "@virtari-packages/native-card";
import { useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Cluster, Grid, Stack } from "@virtari-packages/native-layout";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/native-segmented-control";
import * as pack from "@virtari-packages/native-shaders";
import { SHADER_PALETTES, Shader, mesh, useShaderTouch, wake, type ShaderDefinition, type ShaderProps, type ShaderStrength } from "@virtari-packages/native-shaders";
import { Slider } from "@virtari-packages/native-slider";
import { Switch } from "@virtari-packages/native-switch";
import { Heading, Text } from "@virtari-packages/native-text";
import { springTo } from "@virtari-packages/native-utils";
import { useCallback, useState } from "react";
import { View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Demo } from "./Demo";

/** Every shader the pack exports, so one that is added on the web shows up here by itself. */
const shaders = Object.values(pack).filter((value): value is ShaderDefinition => !!value && typeof value === "object" && "source" in value && "kind" in value);
const title = (name: string) => name[0]!.toUpperCase() + name.slice(1);
/** The ones that answer a finger or a pointer, and the ones that answer the scroll, by what they list in `input`. */
const touchable = shaders.filter((shader) => shader.input?.some((kind) => kind !== "scroll"));
const scrolling = shaders.filter((shader) => shader.input?.includes("scroll"));
/** Points a second of dragging that count as a full pull. */
const FAST_DRAG = 1200;

/** A filled shader takes no touches, so the card around it passes them on. Presses and scrolling in the card work as before. */
function TouchCard({ shader }: { shader: ShaderDefinition }) {
  const touch = useShaderTouch();
  return (
    <Card style={{ overflow: "hidden" }} {...touch.handlers}>
      <Shader shader={shader} fill touch={touch} strength="vivid" motion="still" />
      <Text weight="medium">{`${title(shader.name)} in a card`}</Text>
      <Text tone="muted">The card hands its touches to the image behind.</Text>
    </Card>
  );
}

/** The same source, fed by a gesture of the application on the UI thread. */
function GestureCard({ shader }: { shader: ShaderDefinition }) {
  const touch = useShaderTouch(), { press, move, release } = touch;
  const pan = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: "pan-y",
    maxPointers: 1,
    onBegin: (event) => { "worklet"; press(event.absoluteX, event.absoluteY); },
    onUpdate: (event) => { "worklet"; move(event.absoluteX, event.absoluteY); },
    onFinalize: () => { "worklet"; release(); },
  });
  return (
    <GestureDetector gesture={pan}>
      <Card style={{ overflow: "hidden" }}>
        <Shader shader={shader} fill touch={touch} strength="vivid" motion="still" />
        <Text weight="medium">{`${title(shader.name)} under a pan gesture`}</Text>
        <Text tone="muted">Drag sideways. The gesture reports the finger to the image.</Text>
      </Card>
    </GestureDetector>
  );
}

/**
 * A control drives a shader. The divider keeps its place, its speed and its grip in shared values,
 * and `params` reads them on the UI thread, so nothing renders while it is dragged.
 */
function Divider() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const sign = useDirection() === "rtl" ? -1 : 1;
  const [at, setAt] = useState(50);
  const x = useSharedValue(0.5), y = useSharedValue(0.5), pull = useSharedValue(0), open = useSharedValue(0);
  const width = useSharedValue(1), height = useSharedValue(1);
  const drive = useCallback(() => {
    "worklet";
    return { x: x.value, y: y.value, pull: pull.value, open: open.value };
  }, [x, y, pull, open]);
  const pan = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: "pan-y",
    maxPointers: 1,
    activeOffsetX: [-theme.space[1], theme.space[1]],
    failOffsetY: [-theme.space[3], theme.space[3]],
    onActivate: (event) => {
      "worklet";
      y.value = event.y / height.value;
      open.value = springTo(1, "quick", reduced);
    },
    onUpdate: (event) => {
      "worklet";
      // The shader counts from the reading side, as the layout does.
      const across = Math.min(1, Math.max(0, event.x / width.value));
      x.value = sign < 0 ? 1 - across : across;
      y.value = event.y / height.value;
      pull.value = Math.min(1, Math.max(-1, (event.velocityX * sign) / FAST_DRAG));
    },
    onFinalize: () => {
      "worklet";
      open.value = springTo(0, "settle", reduced);
      pull.value = springTo(0, "settle", reduced);
      scheduleOnRN(setAt, Math.round(x.value * 100));
    },
  });
  return (
    <>
      <GestureDetector gesture={pan}>
        <View onLayout={(event) => { width.value = event.nativeEvent.layout.width; height.value = event.nativeEvent.layout.height; }}>
          <Shader shader={wake} strength="vivid" params={drive} style={{ aspectRatio: 1.8, borderRadius: theme.radius.card, padding: theme.spacing.surfacePaddingInline, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
            <Text weight="medium">Before</Text>
            <Text weight="medium">After</Text>
          </Shader>
        </View>
      </GestureDetector>
      <Slider accessibilityLabel="Divider" value={[at]} onValueChange={([next = 0]) => { setAt(next); x.value = springTo(next / 100, "quick", reduced); }} />
    </>
  );
}

/** A picture with its name under it. */
function Sample({ label, ...props }: { label: string } & ShaderProps) {
  const theme = useTheme();
  return (
    <Stack gap="xs">
      <Shader {...props} style={{ aspectRatio: 1.4, borderRadius: theme.radius.card }} />
      <Text size="2" tone="muted">{label}</Text>
    </Stack>
  );
}

export default function ShaderDemos() {
  const theme = useTheme();
  const [moving, setMoving] = useState(true);
  const [strength, setStrength] = useState<ShaderStrength>("soft");
  const [warp, setWarp] = useState(55);
  const panel = { padding: theme.spacing.surfacePaddingInline, gap: theme.spacing.labelGap, borderRadius: theme.radius.card } as const;
  return (
    <>
      <Demo title="Behind content" description="The shader wraps what lies on it. It moves slowly, on the UI thread.">
        <Shader shader={mesh} strength="vivid" paused={!moving} style={[panel, { aspectRatio: 1.6, justifyContent: "flex-end" }]}>
          <Heading level={2} size="5">Soft by default</Heading>
          <Text>Colors come from the theme and follow light and dark.</Text>
        </Shader>
        <Cluster gap="sm"><Switch accessibilityLabel="Move" checked={moving} onCheckedChange={setMoving} /><Text>Move</Text></Cluster>
      </Demo>
      <Demo title="Shaders" description="Each at its best still frame.">
        <Grid gap="sm" minItemWidth={theme.layout.rowMinCol}>
          {shaders.map((shader) => <Sample key={shader.name} label={title(shader.name)} shader={shader} strength="vivid" motion="still" interactive={false} />)}
        </Grid>
      </Demo>
      {touchable.length > 0 && (
        <Demo title="Touch" description="A shader that lists the finger in its input answers it: the place, the speed, a press and the path behind. The touch still reaches what lies on it, and the page still scrolls.">
          {touchable.map((shader) => (
            <Shader key={shader.name} shader={shader} strength="vivid" motion="still" style={[panel, { aspectRatio: 1.6, justifyContent: "flex-end" }]}>
              <Heading level={2} size="4">{title(shader.name)}</Heading>
              <Text>Press, drag and let go.</Text>
            </Shader>
          ))}
          <TouchCard shader={touchable[0]!} />
          <GestureCard shader={touchable[0]!} />
        </Demo>
      )}
      {scrolling.length > 0 && (
        <Demo title="Scroll" description="A shader that lists the scroll reads how far it has passed through the window and how fast. It finds its own place, with no prop.">
          {scrolling.map((shader) => (
            <Shader key={shader.name} shader={shader} strength="vivid" motion="still" style={[panel, { aspectRatio: 1.2, justifyContent: "flex-end" }]}>
              <Heading level={2} size="4">{title(shader.name)}</Heading>
              <Text>Scroll the page.</Text>
            </Shader>
          ))}
        </Demo>
      )}
      <Demo title="Driven by a control" description="Drag the divider. Wake takes its place, pull and grip from the gesture through shared values.">
        <Divider />
      </Demo>
      <Demo title="Palettes" description="Named palettes follow the theme. The first four turn to the hue of the primary color.">
        <Grid gap="sm" minItemWidth={theme.layout.rowMinCol}>
          {SHADER_PALETTES.map((palette) => <Sample key={palette} label={title(palette)} shader={mesh} palette={palette} strength="vivid" motion="still" />)}
          <Sample label="Theme colors" shader={mesh} palette={[theme.color.successBg, theme.color.successSolid, theme.color.infoSolid]} strength="vivid" motion="still" />
        </Grid>
      </Demo>
      <Demo title="Strength" description="Quiet keeps body text readable.">
        <SegmentedControl accessibilityLabel="Strength" value={strength} onValueChange={(next) => setStrength(next as ShaderStrength)}>
          <SegmentedControlItem value="quiet">Quiet</SegmentedControlItem>
          <SegmentedControlItem value="soft">Soft</SegmentedControlItem>
          <SegmentedControlItem value="vivid">Vivid</SegmentedControlItem>
        </SegmentedControl>
        <Shader shader={mesh} strength={strength} motion="still" seed={2} style={panel}>
          <Text weight="medium">Release notes</Text>
          <Text tone="muted">Text lies on the image, so pick the strength by what has to be read on it.</Text>
        </Shader>
      </Demo>
      <Demo title="In a card" description="With fill it lies behind the other children and takes the color of the panel as its ground.">
        <Card style={{ overflow: "hidden" }}>
          <Shader shader={mesh} fill palette="dusk" fade="top" motion="still" seed={1} />
          <Text weight="medium">Evening plan</Text>
          <Text tone="muted">The image fades into the card at the top.</Text>
        </Card>
      </Demo>
      <Demo title="Fades" description="An edge melts into the surface behind.">
        <Grid gap="sm" minItemWidth={theme.layout.rowMinCol}>
          {(["top", "bottom", "start", "end", "edges"] as const).map((fade) => <Sample key={fade} label={title(fade)} shader={mesh} palette="tide" strength="vivid" fade={fade} motion="still" />)}
        </Grid>
      </Demo>
      <Demo title="Numbers" description="Each shader has its own. Mesh takes warp and contrast.">
        <Shader shader={mesh} palette="ember" strength="vivid" motion="still" grain={0} params={{ warp: warp / 100 }} style={{ aspectRatio: 2.4, borderRadius: theme.radius.card }} />
        <Slider accessibilityLabel="Warp" value={[warp]} onValueChange={([next = 0]) => setWarp(next)} />
      </Demo>
    </>
  );
}
