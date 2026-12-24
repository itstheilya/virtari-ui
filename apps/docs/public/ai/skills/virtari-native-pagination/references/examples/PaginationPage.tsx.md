# Original documentation page

Source ID: `native/apps/example/src/pages/PaginationPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { Pagination, type PaginationSize } from "@virtari-packages/native-pagination";
import { Text } from "@virtari-packages/native-text";
import { Demo } from "../Demo";

const SIZES: PaginationSize[] = ["sm", "md", "lg"];

export function PaginationPage() {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [simple, setSimple] = useState(3);
  return (
    <>
      <Demo title="Orders" description="Tap a number, or pick the highlight up and drop it on another page.">
        <Pagination.Default
          testID="orders"
          page={page}
          pageSize={pageSize}
          total={248}
          onPageChange={setPage}
          onPageSizeChange={(next) => { setPageSize(next); setPage(0); }}
          pageSizeOptions={[10, 25, 50]}
        />
      </Demo>
      <Demo title="Sizes">
        <View style={{ gap: theme.space[5] }}>
          {SIZES.map((size) => <Pagination.Default key={size} size={size} hideInfo page={simple} pageSize={10} total={120} onPageChange={setSimple} />)}
        </View>
      </Demo>
      <Demo title="Few pages, and words on the buttons">
        <Pagination.Root page={simple % 4} pageSize={10} total={40} onPageChange={setSimple}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: theme.space[2] }}>
            <Pagination.Prev>Previous</Pagination.Prev>
            <Pagination.Pages />
            <Pagination.Next>Next</Pagination.Next>
          </View>
        </Pagination.Root>
      </Demo>
      <Demo title="Previous and next only">
        <Pagination.Root page={simple} pageSize={10} total={120} onPageChange={setSimple}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Pagination.Prev />
            <Pagination.Info renderLabel={({ start, end, total }) => <Text size="2" tone="muted">{`${start} to ${end} of ${total} orders`}</Text>} />
            <Pagination.Next />
          </View>
        </Pagination.Root>
      </Demo>
    </>
  );
}

```
