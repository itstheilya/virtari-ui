import "@virtari-packages/react-shaders/styles";
import "../styles/shaders-page.css";
import { Shader, mesh } from "@virtari-packages/react-shaders";
import { Button } from "@virtari-packages/react-button";
import { Stack } from "@virtari-packages/react-layout";
import { Heading, Text } from "@virtari-packages/react-text";
import { useSite } from "./useSite";

/** A small hero: text on `quiet`, which is what the pack is for. It holds still, so the page has one mover. */
export default function ShaderSpecimen() {
  const { say } = useSite();
  return (
    <Shader shader={mesh} strength="quiet" motion="still" className="shaders-specimen">
      <Stack gap="md">
        <Stack gap="xs">
          <Heading level={2} size="5">{say("A calm place to start", "جایی آرام برای شروع")}</Heading>
          <Text as="p" tone="muted">{say("Soft color behind the words, quiet enough to read on.", "رنگی نرم پشت واژه‌ها، آن‌قدر آرام که بشود رویش خواند.")}</Text>
        </Stack>
        <div><Button size="sm">{say("Get started", "شروع کنید")}</Button></div>
      </Stack>
    </Shader>
  );
}
