# Original documentation page

Source ID: `native/apps/example/src/pages/ErrorPagePage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { Button } from "@virtari-packages/native-button";
import { CodeBlock } from "@virtari-packages/native-code";
import {
  ErrorBoundary, ErrorPage, ErrorPageActions, ErrorPageArt, ErrorPageCode, ErrorPageDescription, ErrorPageDetails, ErrorPageMedia, ErrorPageTitle,
} from "@virtari-packages/native-error-page";
import { Demo } from "../Demo";

function Invoice({ broken }: { broken: boolean }) {
  if (broken) throw new Error("Invoice 1042 has no currency");
  return null;
}

export function ErrorPagePage() {
  const [broken, setBroken] = useState(false);
  return (
    <>
      <Demo title="Crash, caught by an error boundary" description="Break it to see the page take the place of what broke.">
        <ErrorBoundary
          onReset={() => setBroken(false)}
          fallback={({ error, reset }) => (
            <ErrorPage
              fill="region"
              focusOnMount
              footer={<ErrorPageDetails summary="Technical details"><CodeBlock code={String(error)} /></ErrorPageDetails>}
            >
              <ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia>
              <ErrorPageTitle level={2}>This invoice could not be shown</ErrorPageTitle>
              <ErrorPageDescription>Nothing was changed. Try again, or open another invoice.</ErrorPageDescription>
              <ErrorPageActions><Button size="lg" onPress={reset}>Try again</Button></ErrorPageActions>
            </ErrorPage>
          )}
        >
          <Invoice broken={broken} />
          <Button color="danger" variant="soft" onPress={() => setBroken(true)}>Break this invoice</Button>
        </ErrorBoundary>
      </Demo>
      <Demo title="Not found">
        <ErrorPage fill="region">
          <ErrorPageMedia><ErrorPageArt kind="not-found" /></ErrorPageMedia>
          <ErrorPageCode>Error 404</ErrorPageCode>
          <ErrorPageTitle level={2}>We can’t find this project</ErrorPageTitle>
          <ErrorPageDescription>The link may be old, or the project may have been deleted.</ErrorPageDescription>
          <ErrorPageActions>
            <Button size="lg">Go to projects</Button>
            <Button size="lg" variant="ghost" color="contrast">Search</Button>
          </ErrorPageActions>
        </ErrorPage>
      </Demo>
      <Demo title="Offline">
        <ErrorPage fill="region">
          <ErrorPageMedia><ErrorPageArt kind="offline" /></ErrorPageMedia>
          <ErrorPageTitle level={2}>You’re offline</ErrorPageTitle>
          <ErrorPageDescription>Check your connection. What you wrote is still here.</ErrorPageDescription>
          <ErrorPageActions><Button size="lg">Try again</Button></ErrorPageActions>
        </ErrorPage>
      </Demo>
      <Demo title="No access">
        <ErrorPage fill="region">
          <ErrorPageMedia><ErrorPageArt kind="forbidden" /></ErrorPageMedia>
          <ErrorPageTitle level={2}>You don’t have access</ErrorPageTitle>
          <ErrorPageDescription>Ask the owner to share it with you.</ErrorPageDescription>
          <ErrorPageActions><Button size="lg">Request access</Button></ErrorPageActions>
        </ErrorPage>
      </Demo>
      <Demo title="Maintenance">
        <ErrorPage fill="region">
          <ErrorPageMedia><ErrorPageArt kind="maintenance" /></ErrorPageMedia>
          <ErrorPageTitle level={2}>We’ll be back soon</ErrorPageTitle>
          <ErrorPageDescription>We are updating the service. It should take about twenty minutes.</ErrorPageDescription>
          <ErrorPageActions><Button size="lg">Check again</Button></ErrorPageActions>
        </ErrorPage>
      </Demo>
    </>
  );
}

```
