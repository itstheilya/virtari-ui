# Original documentation page

Source ID: `native/apps/example/src/pages/CardPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, type CardSize, type CardVariant } from "@virtari-packages/native-card";
import { useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const VARIANTS: CardVariant[] = ["surface", "outline", "soft", "ghost"];
const SIZES: CardSize[] = ["sm", "md", "lg"];

export function CardPage() {
  const theme = useTheme();
  const [opened, setOpened] = useState(0);
  return (
    <>
      <Demo title="Variants">
        {VARIANTS.map((variant) => (
          <Card key={variant} variant={variant}>
            <CardHeader>
              <CardTitle>{variant}</CardTitle>
              <CardDescription>A short line that says what is inside.</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </Demo>
      <Demo title="Pressable" description="The whole card is one button.">
        <Card onPress={() => setOpened(opened + 1)}>
          <CardHeader>
            <CardTitle>Quarterly report</CardTitle>
            <CardDescription>{opened ? `Opened ${opened} times` : "Edited 2 hours ago by Noah"}</CardDescription>
          </CardHeader>
        </Card>
        <Card variant="outline" disabled onPress={() => {}}>
          <CardHeader><CardTitle>Archived</CardTitle><CardDescription>Not available on your plan.</CardDescription></CardHeader>
        </Card>
      </Demo>
      <Demo title="Sections and media">
        <Card>
          {/* virtari-allow VDN003: stands in for a picture */}
          <View style={{ height: 120, backgroundColor: theme.color.primaryBgActive }} />
          <CardHeader>
            <CardTitle>Weekend in Isfahan</CardTitle>
            <CardDescription>Two nights, breakfast included</CardDescription>
          </CardHeader>
          <CardContent>A quiet courtyard house, ten minutes on foot from the square.</CardContent>
          <CardFooter>
            <Button size="sm">Book</Button>
            <Button size="sm" variant="ghost">Details</Button>
          </CardFooter>
        </Card>
      </Demo>
      <Demo title="Nested" description="Inner corners follow the outer ones.">
        <Card size="sm">
          <Text weight="semibold" style={{ marginBottom: theme.space[2] }}>Workspace</Text>
          <Card size="sm">
            <Text size="2" style={{ marginBottom: theme.space[2] }}>Team</Text>
            <Card size="sm"><Text size="2">Member</Text></Card>
          </Card>
        </Card>
      </Demo>
      <Demo title="Sizes">
        {SIZES.map((size) => (
          <Card key={size} size={size} variant="outline">
            <CardHeader><CardTitle>{`Size ${size}`}</CardTitle><CardDescription>Padding and type follow the size.</CardDescription></CardHeader>
            <CardFooter><Button size="xs" variant="soft">Action</Button></CardFooter>
          </Card>
        ))}
      </Demo>
    </>
  );
}

```
