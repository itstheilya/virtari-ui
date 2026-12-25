# Original documentation page

Source ID: `native/apps/example/src/pages/CarouselPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { Carousel, CarouselSlide, type CarouselVariant } from "@virtari-packages/native-carousel";
import { Surface, useTheme, type Intent } from "@virtari-packages/native-core";
import { Heading, Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const TONES: Intent[] = ["primary", "accent", "success", "info", "danger"];
const VARIANTS: CarouselVariant[] = ["inside", "outside", "minimal", "solid"];

function Picture({ index, height = 160 }: { index: number; height?: number }) {
  const theme = useTheme();
  const tone = TONES[index % TONES.length]!;
  return (
    <View style={{ flexGrow: 1, minHeight: height, alignItems: "center", justifyContent: "center", backgroundColor: theme.color[`${tone}BgActive`], borderRadius: theme.radius.card }}>
      <Text size="6" weight="semibold" tone={tone}>{index + 1}</Text>
    </View>
  );
}
const pictures = (count: number, height?: number) => Array.from({ length: count }, (_, index) => <Picture key={index} index={index} height={height} />);

export function CarouselPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Swipe" description="Drag a slide, tap a dot or slide along the dots."><Carousel accessibilityLabel="Pictures">{pictures(5)}</Carousel></Demo>
      <Demo title="Buttons and loop"><Carousel navigation loop paginationLook="bars" accessibilityLabel="Loop">{pictures(4)}</Carousel></Demo>
      <Demo title="Autoplay" description="Stops when you take over."><Carousel autoplay={{ delay: 2500 }} loop paginationPosition="outside" color="accent" accessibilityLabel="Autoplay">{pictures(4)}</Carousel></Demo>
      <Demo title="Next one peeks in">
        <Carousel slidesPerView={1.25} spaceBetween={12} paginationPosition="outside" accessibilityLabel="Plans">
          {(["Starter", "Team", "Enterprise"] as const).map((name, index) => (
            <CarouselSlide key={name}>
              <Surface radius={theme.radius.card} style={{ flexGrow: 1, padding: theme.spacing.slotGap, gap: theme.spacing.stackGap }}>
                <Heading level={4} size="3">{name}</Heading>
                <Text size="2" tone="muted">{["For one person.", "For up to twenty people who share projects and a calendar.", "Your own region and contract."][index]}</Text>
                <Button size="sm" variant="soft" style={{ alignSelf: "flex-start", marginTop: "auto" }}>{`Choose ${name}`}</Button>
              </Surface>
            </CarouselSlide>
          ))}
        </Carousel>
      </Demo>
      <Demo title="As many as fit" description="minSlideWidth shows more slides when the carousel is wide, and keeps the part that peeks in.">
        <Carousel slidesPerView={1.2} minSlideWidth={220} spaceBetween={12} paginationPosition="outside" accessibilityLabel="Fitted">{pictures(8, 120)}</Carousel>
      </Demo>
      <Demo title="Coverflow"><Carousel effect="coverflow" slidesPerView={1.6} centeredSlides initialSlide={1} paginationPosition="outside" accessibilityLabel="Coverflow">{pictures(5)}</Carousel></Demo>
      <Demo title="Fade"><Carousel effect="fade" color="neutral" accessibilityLabel="Fade">{pictures(3)}</Carousel></Demo>
      {VARIANTS.map((variant) => (
        <Demo key={variant} title={`Buttons: ${variant}`}><Carousel navigation variant={variant} size="sm" shape={variant === "solid" ? "square" : "pill"} pagination={false} initialSlide={1}>{pictures(3, 100)}</Carousel></Demo>
      ))}
      <Demo title="Vertical, many slides"><Carousel orientation="vertical" navigation size="sm" style={{ aspectRatio: 1.5 }} accessibilityLabel="Vertical">{pictures(4)}</Carousel><Carousel accessibilityLabel="Many">{pictures(14, 130)}</Carousel></Demo>
    </>
  );
}

```
