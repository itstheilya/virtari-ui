# Original documentation page

Source ID: `native/apps/example/src/pages/SidebarPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconFolder from "@tabler/icons-react-native/IconFolder";
import IconHome from "@tabler/icons-react-native/IconHome";
import IconInbox from "@tabler/icons-react-native/IconInbox";
import IconSettings from "@tabler/icons-react-native/IconSettings";
import { useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Nav, NavGroup, NavItem, NavList, NavSubmenu } from "@virtari-packages/native-nav";
import {
  Sidebar, SidebarBody, SidebarFooter, SidebarHeader, SidebarProvider, SidebarSeparator, SidebarTrigger, useSidebar,
  type SidebarBackground, type SidebarPresentation, type SidebarSide,
} from "@virtari-packages/native-sidebar";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const NAMES: Record<string, string> = { "/": "Home", "/inbox": "Inbox", "/web": "Website", "/app": "Mobile app", "/alerts": "Notifications", "/settings": "Settings" };

function Contents({ path, go }: { path: string; go: (path: string) => void }) {
  const theme = useTheme();
  const { collapsed } = useSidebar();
  return (
    <>
      <SidebarHeader>
        {collapsed ? null : <Text size="3" weight="semibold" truncate style={{ flex: 1, paddingStart: theme.space[3] }}>Northwind</Text>}
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarBody>
        <Nav accessibilityLabel="Main" currentPath={path} onNavigate={go}>
          <NavList>
            <NavItem href="/" icon={<Icon icon={IconHome} />} label="Home" />
            <NavItem href="/inbox" icon={<Icon icon={IconInbox} />} label="Inbox" badge={3} />
            <NavItem
              icon={<Icon icon={IconFolder} />}
              label="Projects"
              defaultOpen
              submenu={<NavSubmenu><NavList><NavItem href="/web" label="Website" /><NavItem href="/app" label="Mobile app" /></NavList></NavSubmenu>}
            />
          </NavList>
          <NavGroup label="Account"><NavList><NavItem href="/alerts" icon={<Icon icon={IconBell} />} label="Notifications" /></NavList></NavGroup>
        </Nav>
      </SidebarBody>
      <SidebarSeparator />
      <SidebarFooter>
        <Nav accessibilityLabel="Settings" currentPath={path} onNavigate={go} style={{ flex: 1 }}>
          <NavItem href="/settings" icon={<Icon icon={IconSettings} />} label="Settings" />
        </Nav>
      </SidebarFooter>
    </>
  );
}

function Screen({ presentation, side, background, height = 460, children }: { presentation: SidebarPresentation; side?: SidebarSide; background?: SidebarBackground; height?: number; children?: ReactNode }) {
  const theme = useTheme();
  const [path, go] = useState("/inbox");
  const sidebar = <Sidebar side={side} size="sm" background={background}><Contents path={path} go={go} /></Sidebar>;
  const drawer = presentation === "drawer";
  return (
    <View style={{ height, borderRadius: theme.radius.surface, borderWidth: 1, borderColor: theme.color.borderMuted, overflow: "hidden" }}>
      <SidebarProvider presentation={presentation}>
        {side === "end" ? null : sidebar}
        <View style={{ flex: 1, padding: theme.space[2], gap: theme.spacing.stackGap }}>
          <View style={{ flexDirection: side === "end" ? "row-reverse" : "row", alignItems: "center", gap: theme.space[1] }}>
            {drawer ? <SidebarTrigger accessibilityLabel={`Menu, ${side ?? "start"}`} /> : null}
            <Text weight="semibold" style={{ flex: 1, paddingHorizontal: theme.space[1] }}>{NAMES[path]}</Text>
          </View>
          <Text size="2" tone="muted" style={{ paddingHorizontal: theme.space[1] }}>{children}</Text>
        </View>
        {side === "end" ? sidebar : null}
      </SidebarProvider>
    </View>
  );
}

export function SidebarPage() {
  return (
    <>
      <Demo title="Phone: a drawer" description="Pull it from the edge, throw it back, or use the button.">
        <Screen presentation="drawer" height={200}>Drag from the left edge of this box. The drawer follows your finger.</Screen>
      </Demo>
      <Demo title="Tablet: a column" description="Drag its inner edge, or press the arrow. Icons stay where they are while the words leave.">
        <Screen presentation="docked">Grab the handle.</Screen>
      </Demo>
      <Demo title="At the end, on a muted fill">
        <Screen presentation="docked" side="end" background="muted">For details of what is on the page.</Screen>
      </Demo>
      <Demo title="Drawer from the end">
        <Screen presentation="drawer" side="end" height={140}>Filters, or a second level.</Screen>
      </Demo>
    </>
  );
}

```
