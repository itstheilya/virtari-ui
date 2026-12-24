# Original documentation page

Source ID: `native/apps/example/src/pages/AvatarPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { View } from "react-native";
import { Avatar, type AvatarColor, type AvatarSize } from "@virtari-packages/native-avatar";
import { useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const SIZES: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];
const COLORS: AvatarColor[] = ["neutral", "1", "2", "3", "4", "5", "6", "7", "8"];
const PEOPLE = [["Aria Hosseini", "AH", "Design lead"], ["Noah Kim", "NK", "Engineering"], ["Lena Fischer", "LF", "Research"]] as const;
const PORTRAIT = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwAgMAAAAqbBEUAAAADFBMVEX/xIxcNiT0zrAkWIxu87DdAAAAmklEQVR42rXQsQ3CQAwFUB9RGhqqLMESuRFSxBRMwxL0NEjILJF5qDJApOMcnx0jnSiQ+JWf5H86GeC/CYjR0CGOBszRuWUMNXSM0VWs5BEEsYByFCfGVdAKhgrOjPvvCIJYgf8BCKACYNh1jkQPw57oZtgRXQyH13PWuUk5U0HPWArSmtIQzNuW7qXk9jwaxbT15YUP9IrlC95il7QQ93nkKgAAAABJRU5ErkJggg==";

export function AvatarPage() {
  const theme = useTheme();
  return (
    <>
      <Demo title="Pictures"><DemoRow>{SIZES.map((size) => <Avatar key={size} size={size} src={PORTRAIT} alt="Aria Hosseini" fallback="AH" />)}</DemoRow></Demo>
      <Demo title="Initials"><DemoRow>{SIZES.map((size) => <Avatar key={size} size={size} alt="Noah Kim" fallback="NK" />)}</DemoRow></Demo>
      <Demo title="Colors" description="auto picks one of eight from a stable key.">
        <DemoRow>{COLORS.map((color) => <Avatar key={color} color={color} alt={`Color ${color}`} fallback={color === "neutral" ? "N" : color} />)}</DemoRow>
      </Demo>
      <Demo title="A picture that fails"><Avatar src="data:image/png;base64,broken" alt="Lena Fischer" fallback="LF" color="auto" /></Demo>
      <Demo title="In a list">
        {PEOPLE.map(([name, initials, role], i) => (
          <View key={name} style={{ flexDirection: "row", alignItems: "center", gap: theme.space[3] }}>
            <Avatar src={i === 0 ? PORTRAIT : undefined} alt="" fallback={initials} color="auto" colorKey={name} />
            <View style={{ flex: 1 }}>
              <Text weight="medium">{name}</Text>
              <Text size="2" tone="muted">{role}</Text>
            </View>
          </View>
        ))}
      </Demo>
    </>
  );
}

```
