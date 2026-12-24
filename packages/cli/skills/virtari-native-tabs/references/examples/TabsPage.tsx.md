# Original documentation page

Source ID: `native/apps/example/src/pages/TabsPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconCreditCard from "@tabler/icons-react-native/IconCreditCard";
import IconUser from "@tabler/icons-react-native/IconUser";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Tabs, TabsContent, TabsList, TabsPanels, TabsTrigger, type TabsSize, type TabsVariant } from "@virtari-packages/native-tabs";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const VARIANTS: TabsVariant[] = ["underline", "line", "pills", "segmented", "boxed", "bordered", "solid", "soft", "ghost"];
const SIZES: TabsSize[] = ["xs", "sm", "md", "lg"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const COPY: Record<string, string> = {
  account: "Your name, photo and sign-in email.",
  billing: "Plan, invoices and payment method.",
  alerts: "Choose what reaches you, and where.",
};

function Panel({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <View style={{ padding: theme.space[4], borderRadius: theme.radius.card, backgroundColor: theme.surface.surface.solid }}>
      <Text tone="muted">{children}</Text>
    </View>
  );
}

export function TabsPage() {
  const theme = useTheme();
  const [month, setMonth] = useState("March");
  return (
    <>
      <Demo title="Settings" description="Drag the panel sideways, or pick the underline up and carry it to another tab.">
        <Tabs defaultValue="account">
          <TabsList testID="tabs-settings" accessibilityLabel="Settings">
            <TabsTrigger value="account"><Icon icon={IconUser} />Account</TabsTrigger>
            <TabsTrigger value="billing"><Icon icon={IconCreditCard} />Billing</TabsTrigger>
            <TabsTrigger value="alerts"><Icon icon={IconBell} />Alerts</TabsTrigger>
          </TabsList>
          <TabsPanels>
            {Object.entries(COPY).map(([value, words]) => (
              <TabsContent key={value} value={value} testID={`panel-${value}`}><Panel>{words}</Panel></TabsContent>
            ))}
          </TabsPanels>
        </Tabs>
      </Demo>

      <Demo title="Variants" description="Every indicator travels on a spring and can be dragged.">
        <View style={{ gap: theme.space[5] }}>
          {VARIANTS.map((variant) => (
            <Tabs key={variant} defaultValue="day">
              <TabsList variant={variant} testID={`tabs-${variant}`} accessibilityLabel={variant}>
                <TabsTrigger value="day">Day</TabsTrigger>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="month">Month</TabsTrigger>
                <TabsTrigger value="year" disabled>Year</TabsTrigger>
              </TabsList>
            </Tabs>
          ))}
        </View>
      </Demo>

      <Demo title="Sizes">
        <View style={{ gap: theme.space[4] }}>
          {SIZES.map((size) => (
            <Tabs key={size} defaultValue="one">
              <TabsList variant="segmented" size={size} accessibilityLabel={size}>
                <TabsTrigger value="one">{size}</TabsTrigger>
                <TabsTrigger value="two">Two</TabsTrigger>
                <TabsTrigger value="three">Three</TabsTrigger>
              </TabsList>
            </Tabs>
          ))}
        </View>
      </Demo>

      <Demo title="Full width">
        <Tabs defaultValue="all">
          <TabsList variant="segmented" fullWidth testID="tabs-full" accessibilityLabel="Filter">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="closed">Closed</TabsTrigger>
          </TabsList>
        </Tabs>
      </Demo>

      <Demo title="Scrolling list" description="The selected tab scrolls into view. A drag that starts on it moves the pill, a drag anywhere else scrolls.">
        <Tabs value={month} onValueChange={setMonth}>
          <TabsList variant="pills" testID="tabs-months" accessibilityLabel="Month">
            {MONTHS.map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}
          </TabsList>
          <TabsContent value={month}><Panel>{`Showing ${month}.`}</Panel></TabsContent>
        </Tabs>
      </Demo>

      <Demo title="Swipe the panel" description="Without pages: the panel gives a little and the next one arrives from its side.">
        <Tabs defaultValue="account" swipeable>
          <TabsList variant="soft" testID="tabs-swipe" accessibilityLabel="Swipe">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>
          {Object.entries(COPY).map(([value, words]) => (
            <TabsContent key={value} value={value} testID={`swipe-${value}`}><Panel>{words}</Panel></TabsContent>
          ))}
        </Tabs>
      </Demo>

      <Demo title="Vertical">
        <View style={{ gap: theme.space[5] }}>
          {(["underline", "line", "pills", "segmented", "boxed"] as const).map((variant) => (
            <Tabs key={variant} defaultValue="account" orientation="vertical">
              <TabsList variant={variant} testID={`vertical-${variant}`} accessibilityLabel={`Vertical ${variant}`}>
                <TabsTrigger value="account">Account</TabsTrigger>
                <TabsTrigger value="billing">Billing</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
              </TabsList>
              {Object.entries(COPY).map(([value, words]) => (
                <TabsContent key={value} value={value}><Panel>{words}</Panel></TabsContent>
              ))}
            </Tabs>
          ))}
        </View>
      </Demo>

      <Demo title="Without a travelling indicator">
        <Tabs defaultValue="day">
          <TabsList variant="underline" animatedIndicator={false} accessibilityLabel="Static">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
          </TabsList>
        </Tabs>
      </Demo>
    </>
  );
}

```
