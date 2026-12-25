# Original documentation page

Source ID: `native/apps/example/src/pages/SheetPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useRef, useState } from "react";
import { FlatList } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { Stack } from "@virtari-packages/native-layout";
import { Sheet, useSheetScroll } from "@virtari-packages/native-sheet";
import { Text } from "@virtari-packages/native-text";
import type { ViewRef } from "@virtari-packages/native-utils";
import { Demo } from "../Demo";

const SPACES = ["Design", "Engineering", "Finance", "Growth", "Legal", "Marketing", "Mobile", "People", "Platform", "Research", "Sales", "Support"];

/** A pull at the start of the list moves the sheet, because the list takes the props of useSheetScroll. */
function SpaceList({ onPick }: { onPick: (space: string) => void }) {
  const scroll = useSheetScroll();
  return (
    <FlatList
      {...scroll}
      data={SPACES}
      keyExtractor={(space) => space}
      renderItem={({ item }) => <Button variant="ghost" color="contrast" size="lg" fullWidth onPress={() => onPick(item)}>{item}</Button>}
    />
  );
}

export function SheetPage() {
  const [choosing, setChoosing] = useState(false);
  const [space, setSpace] = useState("Design");
  const [sorting, setSorting] = useState(false);
  const chooser = useRef<ViewRef>(null), sorter = useRef<ViewRef>(null);
  return (
    <>
      <Demo title="A choice from a list" description="A bottom sheet on a phone, a popover next to its button on a tablet.">
        <Button ref={chooser} variant="outline" onPress={() => setChoosing(true)}>{`Space: ${space}`}</Button>
        <Sheet open={choosing} onDismiss={() => setChoosing(false)} title="Move to a space" tall triggerRef={chooser}>
          <SpaceList onPick={(next) => { setSpace(next); setChoosing(false); }} />
        </Sheet>
      </Demo>
      <Demo title="With a footer" description="The footer stays in reach above the keyboard and takes the place of the close button.">
        <Button ref={sorter} variant="outline" onPress={() => setSorting(true)}>Clear the filters</Button>
        <Sheet
          open={sorting}
          onDismiss={() => setSorting(false)}
          title="Clear all filters?"
          description="The list shows every order again."
          triggerRef={sorter}
          scroll
          footer={<Button size="lg" fullWidth onPress={() => setSorting(false)}>Clear filters</Button>}
        >
          <Stack gap="sm"><Text>Status: paid</Text><Text>Country: Portugal</Text></Stack>
        </Sheet>
      </Demo>
    </>
  );
}

```
