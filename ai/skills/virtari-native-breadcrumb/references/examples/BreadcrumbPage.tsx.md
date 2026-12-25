# Original documentation page

Source ID: `native/apps/example/src/pages/BreadcrumbPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconFolder from "@tabler/icons-react-native/IconFolder";
import IconHome from "@tabler/icons-react-native/IconHome";
import {
  Breadcrumb, BreadcrumbEllipsis, BreadcrumbHome, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage as CurrentPage, BreadcrumbSeparator,
  type BreadcrumbItemData, type BreadcrumbSeparatorPreset, type BreadcrumbSize, type BreadcrumbVariant,
} from "@virtari-packages/native-breadcrumb";
import { Button } from "@virtari-packages/native-button";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const VARIANTS: BreadcrumbVariant[] = ["default", "underline", "ghost", "soft", "solid"];
const SIZES: BreadcrumbSize[] = ["2xs", "xs", "sm", "md", "lg", "xl"];
const SEPARATORS: BreadcrumbSeparatorPreset[] = ["chevron", "slash", "dot", "arrow"];
const SHORT: BreadcrumbItemData[] = [{ label: "Home", href: "/" }, { label: "Projects", href: "/projects" }, { label: "Website" }];
const LONG: BreadcrumbItemData[] = [
  { label: "Files", href: "/", icon: IconHome }, { label: "Clients", href: "/c", icon: IconFolder }, { label: "Northwind", href: "/c/n", icon: IconFolder },
  { label: "Archive" }, { label: "2026", href: "/c/n/26" }, { label: "Contracts and amendments" },
];
const FOLDERS = ["Files", "Clients", "Northwind", "Invoices", "December"];

export function BreadcrumbPage() {
  const theme = useTheme();
  const [depth, setDepth] = useState(2);
  const trail = FOLDERS.slice(0, depth).map((label, index) => ({ label, onPress: () => setDepth(index + 1) }));
  return (
    <>
      <Demo title="In a file browser" description="A new step slides out of the one before it.">
        <Surface radius={theme.radius.card} style={{ padding: theme.space[4], gap: theme.spacing.stackGap }}>
          <Breadcrumb items={trail} />
          <Text size="4" weight="semibold">{FOLDERS[depth - 1]}</Text>
          <View style={{ flexDirection: "row" }}><Button size="sm" variant="soft" disabled={depth === FOLDERS.length} onPress={() => setDepth(depth + 1)}>{`Open ${FOLDERS[depth] ?? "nothing"}`}</Button></View>
        </Surface>
      </Demo>
      <Demo title="Long trails" description="They wrap, or fold their middle into a menu. With auto the trail's own width decides how much folds.">
        <Breadcrumb items={LONG} />
        <Breadcrumb items={LONG} maxItems={3} />
        <Breadcrumb items={LONG} maxItems="auto" accessibilityLabel="Breadcrumb, auto" />
      </Demo>
      <Demo title="Variants">{VARIANTS.map((variant) => <Breadcrumb key={variant} variant={variant} items={[{ label: variant, href: "/" }, ...SHORT.slice(1)]} />)}</Demo>
      <Demo title="Separators">{SEPARATORS.map((separator) => <Breadcrumb key={separator} separator={separator} items={SHORT} />)}</Demo>
      <Demo title="Sizes">{SIZES.map((size) => <Breadcrumb key={size} size={size} items={[{ label: size, href: "/" }, ...SHORT.slice(1)]} />)}</Demo>
      <Demo title="From parts">
        <Breadcrumb variant="ghost">
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbHome /></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="/team">Team</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><CurrentPage>Members</CurrentPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Demo>
    </>
  );
}

```
