# Original documentation page

Source ID: `native/apps/example/src/pages/ChipPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Image } from "react-native";
import IconCalendar from "@tabler/icons-react-native/IconCalendar";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconStar from "@tabler/icons-react-native/IconStar";
import { Button } from "@virtari-packages/native-button";
import { Chip, ChipIcon, ChipLabel, ChipRemove, type ChipAppearance, type ChipSize, type ChipVariant } from "@virtari-packages/native-chip";
import { Icon } from "@virtari-packages/native-icons";
import { Demo, DemoRow } from "../Demo";

const VARIANTS: ChipVariant[] = ["default", "primary", "success", "warning", "danger", "info"];
const APPEARANCES: ChipAppearance[] = ["soft", "solid", "outline"];
const SIZES: ChipSize[] = ["sm", "md", "lg"];
const PEOPLE = ["Aria Hosseini", "Noah Kim", "Lena Fischer"];
const FILTERS = ["Unread", "Starred", "This week"];
const PORTRAIT = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwAgMAAAAqbBEUAAAADFBMVEX/xIxcNiT0zrAkWIxu87DdAAAAmklEQVR42rXQsQ3CQAwFUB9RGhqqLMESuRFSxBRMwxL0NEjILJF5qDJApOMcnx0jnSiQ+JWf5H86GeC/CYjR0CGOBszRuWUMNXSM0VWs5BEEsYByFCfGVdAKhgrOjPvvCIJYgf8BCKACYNh1jkQPw57oZtgRXQyH13PWuUk5U0HPWArSmtIQzNuW7qXk9jwaxbT15YUP9IrlC95il7QQ93nkKgAAAABJRU5ErkJggg==";

export function ChipPage() {
  const [chosen, setChosen] = useState(["Unread"]);
  const [people, setPeople] = useState(PEOPLE);
  const [leaving, setLeaving] = useState<string | null>(null);
  return (
    <>
      {APPEARANCES.map((appearance) => (
        <Demo key={appearance} title={appearance}>
          <DemoRow>
            {VARIANTS.map((variant) => (
              <Chip key={variant} variant={variant} appearance={appearance}><ChipIcon><Icon icon={IconStar} /></ChipIcon><ChipLabel>{variant}</ChipLabel></Chip>
            ))}
          </DemoRow>
        </Demo>
      ))}
      <Demo title="Sizes">
        <DemoRow>
          {SIZES.map((size) => (
            <Chip key={size} size={size}><ChipIcon><Icon icon={IconCalendar} /></ChipIcon><ChipLabel>{size}</ChipLabel><ChipRemove onPress={() => {}} /></Chip>
          ))}
        </DemoRow>
      </Demo>
      <Demo title="Filters" description="Each chip is a toggle.">
        <DemoRow>
          {FILTERS.map((name) => {
            const on = chosen.includes(name);
            return (
              <Chip
                key={name}
                variant={on ? "primary" : "default"}
                appearance={on ? "soft" : "outline"}
                accessibilityState={{ selected: on }}
                onPress={() => setChosen(on ? chosen.filter((other) => other !== name) : [...chosen, name])}
              >
                {on ? <ChipIcon><Icon icon={IconCheck} /></ChipIcon> : null}
                <ChipLabel>{name}</ChipLabel>
              </Chip>
            );
          })}
        </DemoRow>
      </Demo>
      <Demo title="People" description="They grow in and shrink away.">
        <DemoRow>
          {people.map((name) => (
            <Chip
              key={name}
              motion={leaving === name ? "exit" : "enter"}
              onMotionEnd={(motion) => { if (motion === "exit") { setPeople((now) => now.filter((other) => other !== name)); setLeaving(null); } }}
            >
              <ChipIcon><Image source={{ uri: PORTRAIT }} style={{ width: "100%", height: "100%" }} /></ChipIcon>
              <ChipLabel>{name}</ChipLabel>
              <ChipRemove onPress={() => setLeaving(name)} />
            </Chip>
          ))}
          {people.length < PEOPLE.length ? <Button size="xs" variant="ghost" onPress={() => setPeople(PEOPLE)}>Reset</Button> : null}
        </DemoRow>
      </Demo>
      <Demo title="States">
        <DemoRow>
          <Chip disabled onPress={() => {}}>Disabled</Chip>
          <Chip disabled variant="primary"><ChipLabel>Locked</ChipLabel><ChipRemove onPress={() => {}} /></Chip>
          <Chip onPress={() => {}} variant="info"><ChipLabel>Press or remove</ChipLabel><ChipRemove onPress={() => {}} /></Chip>
        </DemoRow>
        <Chip style={{ alignSelf: "flex-start" }}><ChipLabel>A label that is much too long for the width of a phone and ends early</ChipLabel><ChipRemove onPress={() => {}} /></Chip>
      </Demo>
    </>
  );
}

```
