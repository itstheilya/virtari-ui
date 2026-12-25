import { Card } from "@virtari-packages/native-card";
import { useTheme } from "@virtari-packages/native-core";
import { Cluster, Grid, Stack } from "@virtari-packages/native-layout";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/native-segmented-control";
import * as pack from "@virtari-packages/native-shaders";
import { SHADER_PALETTES, Shader, mesh, type ShaderDefinition, type ShaderProps, type ShaderStrength } from "@virtari-packages/native-shaders";
import { Slider } from "@virtari-packages/native-slider";
import { Switch } from "@virtari-packages/native-switch";
import { Heading, Text } from "@virtari-packages/native-text";
import { useState } from "react";
import { Demo } from "./Demo";

/** Every shader the pack exports, so one that is added on the web shows up here by itself. */
const shaders = Object.values(pack).filter((value): value is ShaderDefinition => !!value && typeof value === "object" && "source" in value && "kind" in value);
const title = (name: string) => name[0]!.toUpperCase() + name.slice(1);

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
          {shaders.map((shader) => <Sample key={shader.name} label={title(shader.name)} shader={shader} strength="vivid" motion="still" />)}
        </Grid>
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
