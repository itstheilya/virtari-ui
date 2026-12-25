# Original documentation page

Source ID: `native/apps/example/src/pages/NavPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconBell from "@tabler/icons-react-native/IconBell";
import IconFolder from "@tabler/icons-react-native/IconFolder";
import IconHome from "@tabler/icons-react-native/IconHome";
import IconInbox from "@tabler/icons-react-native/IconInbox";
import IconSettings from "@tabler/icons-react-native/IconSettings";
import { CornerInside, Surface, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Nav, NavGroup, NavItem, NavList, NavMega, NavMegaSection, NavSeparator, NavSubmenu, type NavSize, type NavVariant } from "@virtari-packages/native-nav";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const BLOCKS: NavVariant[] = ["ghost", "filled", "pill", "outline", "lift", "none"];
const MARKS: NavVariant[] = ["underline", "reveal", "dot", "tab"];
const SIZES: NavSize[] = ["sm", "md", "lg"];

function Workspace({ path, go, collapsed, tree }: { path: string; go: (href: string) => void; collapsed?: boolean; tree?: boolean }) {
  return (
    <Nav accessibilityLabel="Workspace" currentPath={path} onNavigate={go} collapsed={collapsed} tree={tree}>
      <NavList>
        <NavItem href="/" icon={<Icon icon={IconHome} />} label="Home" />
        <NavItem href="/inbox" icon={<Icon icon={IconInbox} />} label="Inbox" badge={12} />
        <NavItem
          icon={<Icon icon={IconFolder} />}
          label="Projects"
          defaultOpen
          active={collapsed && path.startsWith("/projects")}
          submenu={(
            <NavSubmenu>
              <NavList>
                <NavItem href="/projects/web" label="Website" />
                <NavItem label="Mobile app" submenu={<NavSubmenu><NavList><NavItem href="/projects/ios" label="iOS" /><NavItem href="/projects/android" label="Android" /></NavList></NavSubmenu>} />
                <NavItem href="/projects/old" label="Archive" disabled />
              </NavList>
            </NavSubmenu>
          )}
        />
      </NavList>
      <NavGroup label="Account">
        <NavList>
          <NavItem href="/alerts" icon={<Icon icon={IconBell} />} label="Notifications" />
          <NavItem href="/settings" icon={<Icon icon={IconSettings} />} label="Settings" />
        </NavList>
      </NavGroup>
    </Nav>
  );
}

export function NavPage() {
  const theme = useTheme();
  const [path, setPath] = useState("/projects/web");
  const [tab, setTab] = useState("/a");
  return (
    <>
      <Demo title="In a panel" description="Lists unfold in place. As a rail the same items keep their names for screen readers and open submenus beside them.">
        <View style={{ flexDirection: "row", gap: theme.spacing.stackGap, alignItems: "flex-start" }}>
          <Surface radius={theme.radius.surface} style={{ flex: 1, padding: theme.space[2] }}><CornerInside outer={theme.radius.surface} gap={theme.space[2]}><Workspace path={path} go={setPath} tree /></CornerInside></Surface>
          <Surface radius={theme.radius.surface} style={{ padding: theme.space[1.5] }}><CornerInside outer={theme.radius.surface} gap={theme.space[1.5]}><Workspace path={path} go={setPath} collapsed /></CornerInside></Surface>
        </View>
      </Demo>
      <Demo title="Horizontal" description="Scrolls sideways when it runs out of room. Submenus open below.">
        <Nav orientation="horizontal" accessibilityLabel="Site" currentPath={tab} onNavigate={setTab}>
          <NavList>
            <NavItem href="/a" label="Overview" />
            <NavItem
              label="Products"
              submenu={(
                <NavMega columns={2}>
                  <NavMegaSection heading="Build"><NavItem href="/api" label="API" /><NavItem href="/kit" label="UI kit" /></NavMegaSection>
                  <NavMegaSection heading="Learn"><NavItem href="/docs" label="Docs" /><NavItem href="/guides" label="Guides" /></NavMegaSection>
                </NavMega>
              )}
            />
            <NavItem label="More" submenu={<NavSubmenu><NavList><NavItem href="/about" label="About" /><NavSeparator /><NavItem href="/jobs" label="Careers" /></NavList></NavSubmenu>} />
            <NavItem href="/pricing" label="Pricing" />
            <NavItem href="/contact" label="Contact" />
          </NavList>
        </Nav>
      </Demo>
      <Demo title="Block variants">
        {BLOCKS.map((variant) => (
          <DemoRow key={variant}>
            <Nav orientation="horizontal" variant={variant} accessibilityLabel={variant} currentPath={tab} onNavigate={setTab}>
              <NavList><NavItem href="/a" label={variant} /><NavItem href="/b" label="Second" /><NavItem href="/c" label="Off" disabled /></NavList>
            </Nav>
          </DemoRow>
        ))}
      </Demo>
      <Demo title="Marked variants" description="The mark grows from its middle.">
        {MARKS.map((variant) => (
          <Nav key={variant} orientation="horizontal" variant={variant} accessibilityLabel={variant} currentPath={tab} onNavigate={setTab}>
            <NavList><NavItem href="/a" label={variant} /><NavItem href="/b" label="Second" /><NavItem href="/c" label="Third" /></NavList>
          </Nav>
        ))}
      </Demo>
      <Demo title="Sizes">
        {SIZES.map((size) => (
          <Nav key={size} size={size} accessibilityLabel={size}><NavItem active icon={<Icon icon={IconInbox} />} label={`Size ${size}`} badge="New" /></Nav>
        ))}
        <Text size="2" tone="muted">Every size keeps a 44 point target.</Text>
      </Demo>
    </>
  );
}

```
