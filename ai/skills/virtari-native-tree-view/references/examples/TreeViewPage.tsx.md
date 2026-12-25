# Original documentation page

Source ID: `native/apps/example/src/pages/TreeViewPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import IconFile from "@tabler/icons-react-native/IconFile";
import IconFolder from "@tabler/icons-react-native/IconFolder";
import { CornerInside, Surface, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { TreeView, TreeViewItem } from "@virtari-packages/native-tree-view";
import { Demo } from "../Demo";

const folder = <Icon icon={IconFolder} />, file = <Icon icon={IconFile} />;

function Files() {
  return (
    <>
      <TreeViewItem id="src" label="src" icon={folder}>
        <TreeViewItem id="components" label="components" icon={folder}>
          <TreeViewItem id="button" label="Button.tsx" icon={file} />
          <TreeViewItem id="nav" label="NavigationWithAVeryLongNameThatWraps.tsx" icon={file} />
        </TreeViewItem>
        <TreeViewItem id="app" label="App.tsx" icon={file} />
      </TreeViewItem>
      <TreeViewItem id="assets" label="assets" icon={folder}><TreeViewItem id="logo" label="logo.svg" icon={file} /></TreeViewItem>
      <TreeViewItem id="secrets" label="secrets.json" icon={file} disabled />
      <TreeViewItem id="readme" label="README.md" icon={file} />
    </>
  );
}

export function TreeViewPage() {
  const theme = useTheme();
  const [picked, setPicked] = useState(["components"]);
  const panel = { padding: theme.space[2] };
  return (
    <>
      <Demo title="Pick one" description="The arrow unfolds, the row selects. A folder can be selected while it stays closed.">
        <Surface radius={theme.radius.card} style={panel}>
          <CornerInside outer={theme.radius.card} gap={theme.space[2]}>
            <TreeView accessibilityLabel="Files" selectionMode="single" defaultExpandedIds={["src", "components"]} selectedIds={picked} onSelectionChange={setPicked}><Files /></TreeView>
          </CornerInside>
        </Surface>
        <Text size="2" tone="muted">{`Selected: ${picked[0] ?? "nothing"}`}</Text>
      </Demo>
      <Demo title="Pick several">
        <TreeView accessibilityLabel="Topics" selectionMode="multiple" defaultExpandedIds={["food"]} defaultSelectedIds={["bread", "fruit"]}>
          <TreeViewItem id="food" label="Food"><TreeViewItem id="bread" label="Bread" /><TreeViewItem id="fruit" label="Fruit" /><TreeViewItem id="fish" label="Fish" /></TreeViewItem>
          <TreeViewItem id="home" label="Household"><TreeViewItem id="soap" label="Soap" /></TreeViewItem>
        </TreeView>
      </Demo>
      <Demo title="Only to look around" description="Without selection the whole row unfolds.">
        <TreeView accessibilityLabel="Outline" defaultExpandedIds={["one"]}>
          <TreeViewItem id="one" label="1. Getting started"><TreeViewItem id="install" label="Install" /><TreeViewItem id="theme" label="Theme"><TreeViewItem id="brand" label="Brand colors" /></TreeViewItem></TreeViewItem>
          <TreeViewItem id="two" label="2. Components" />
        </TreeView>
      </Demo>
    </>
  );
}

```
