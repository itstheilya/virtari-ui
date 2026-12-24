# Original documentation page

Source ID: `native/apps/example/src/pages/HeaderPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import type { ReactNode } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconDots from "@tabler/icons-react-native/IconDots";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import {
  Header, HeaderBottom, HeaderCenter, HeaderEnd, HeaderLargeTitle, HeaderMain, HeaderStart, HeaderTitle, HeaderTop, useHeaderScroll,
  type HeaderStickyMode,
} from "@virtari-packages/native-header";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const ORDERS = ["Lena Fischer", "Omid Karimi", "Sofia Rossi", "Jonas Berg", "Mina Park", "Theo Martin", "Ava Novak", "Reza Amini", "Clara Jensen", "Hugo Silva", "Ida Lund", "Noah Weber"];

const Action = ({ icon, label, directional }: { icon: IconComponent; label: string; directional?: boolean }) => (
  <Button variant="ghost" color="contrast" accessibilityLabel={label}><Icon icon={icon} directional={directional} /></Button>
);

function Frame({ height = 360, children }: { height?: number | "auto"; children: ReactNode }) {
  const theme = useTheme();
  return <View style={{ height, overflow: "hidden", borderRadius: theme.radius.surface, borderWidth: 1, borderColor: theme.color.borderMuted }}>{children}</View>;
}

function Orders() {
  const theme = useTheme();
  return ORDERS.map((name, index) => (
    <View key={name} style={{ flexDirection: "row", alignItems: "center", gap: theme.space[3], paddingHorizontal: theme.space[4], paddingVertical: theme.space[3] }}>
      <View style={{ width: theme.size.xs, height: theme.size.xs, borderRadius: theme.radius.full, backgroundColor: [theme.color.primarySolid, theme.color.successSolid, theme.color.accentSolid][index % 3] }} />
      <View><Text size="2" weight="medium">{name}</Text><Text size="1" tone="muted">{`Order ${1042 + index}`}</Text></View>
    </View>
  ));
}

function LargeTitle() {
  const scroll = useHeaderScroll();
  return (
    <Frame>
      <Animated.ScrollView testID="large-title-page" nestedScrollEnabled {...scroll.scrollProps}><Orders /></Animated.ScrollView>
      <Header scroll={scroll} safeArea={false} accessibilityLabel="Orders">
        <HeaderMain sticky="always" center gutter="xs">
          <HeaderStart><Action icon={IconChevronLeft} label="Back" directional /></HeaderStart>
          <HeaderCenter><HeaderTitle level={4}>Orders</HeaderTitle></HeaderCenter>
          <HeaderEnd><Action icon={IconBell} label="Notifications" /><Action icon={IconPlus} label="New order" /></HeaderEnd>
        </HeaderMain>
        <HeaderLargeTitle level={4} size="7">Orders</HeaderLargeTitle>
      </Header>
    </Frame>
  );
}

function Sticky({ mode }: { mode: HeaderStickyMode }) {
  const scroll = useHeaderScroll();
  return (
    <Frame height={240}>
      <Animated.ScrollView testID={`${mode}-page`} nestedScrollEnabled {...scroll.scrollProps}><Orders /></Animated.ScrollView>
      <Header scroll={scroll} safeArea={false} accessibilityLabel={mode}>
        <HeaderMain sticky="always" height="sm"><HeaderCenter><HeaderTitle level={4}>{mode}</HeaderTitle></HeaderCenter></HeaderMain>
        <HeaderBottom sticky={mode} height="sm" gutter="xs"><Button size="sm" variant="soft">All</Button><Button size="sm" variant="ghost">Open</Button><Button size="sm" variant="ghost">Paid</Button></HeaderBottom>
      </Header>
    </Frame>
  );
}

export function HeaderPage() {
  const theme = useTheme();
  const over = useHeaderScroll();
  return (
    <>
      <Demo title="Large title" description="Scroll: the title leaves with the page and moves into the bar."><LargeTitle /></Demo>
      <Demo title="Rows that react" description="smart comes back on the way up. collapse returns only near the top.">
        <Sticky mode="smart" />
        <Sticky mode="collapse" />
      </Demo>
      <Demo title="Over a picture" description="Clear at the top, a surface once the page moves under it.">
        <Frame height={240}>
          <Animated.ScrollView testID="clear-page" nestedScrollEnabled onScroll={over.onScroll} scrollEventThrottle={16}>
            {/* virtari-allow VDN003: stands in for a picture */}
            <View style={{ height: 160, backgroundColor: theme.color.primaryBgActive }} /><Orders />
          </Animated.ScrollView>
          <Header scroll={over} safeArea={false} transparent="at-top" accessibilityLabel="Photo">
            <HeaderMain sticky="always" gutter="xs"><HeaderStart><Action icon={IconChevronLeft} label="Go back" directional /></HeaderStart><HeaderCenter><HeaderTitle level={4}>Photo</HeaderTitle></HeaderCenter><HeaderEnd><Action icon={IconDots} label="More" /></HeaderEnd></HeaderMain>
          </Header>
        </Frame>
      </Demo>
      <Demo title="Still, with rows and fills">
        <Frame height="auto">
          <Header safeArea={false} accessibilityLabel="Shop">
            <HeaderTop background="emphasis" minHeight={36}><HeaderCenter style={{ justifyContent: "center" }}><Text size="1" tone="inherit">Free shipping over 50 euros</Text></HeaderCenter></HeaderTop>
            <HeaderMain center height="lg"><HeaderStart><Action icon={IconChevronLeft} label="Leave" directional /></HeaderStart><HeaderCenter><HeaderTitle level={4}>A title that is far too long for the bar</HeaderTitle></HeaderCenter><HeaderEnd><Button size="sm">Save</Button></HeaderEnd></HeaderMain>
            <HeaderBottom background="muted" height="sm"><Text size="2" tone="muted">Last saved a minute ago</Text></HeaderBottom>
          </Header>
        </Frame>
      </Demo>
    </>
  );
}

```
