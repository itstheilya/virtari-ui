# @virtari-packages/react-error-page

A full-height page with the message in its exact middle, for a crash, a missing page, no access, no connection and maintenance, and the error boundary that shows it.

```tsx
import {
  ErrorBoundary, ErrorPage, ErrorPageActions, ErrorPageArt, ErrorPageDescription, ErrorPageMedia, ErrorPageTitle,
} from "@virtari-packages/react-error-page";
import "@virtari-packages/react-error-page/styles";

<ErrorBoundary
  fallback={({ reset }) => (
    <ErrorPage focusOnMount>
      <ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia>
      <ErrorPageTitle>This page stopped working</ErrorPageTitle>
      <ErrorPageDescription>The problem has been reported. Try again.</ErrorPageDescription>
      <ErrorPageActions><Button size="lg" onClick={reset}>Try again</Button></ErrorPageActions>
    </ErrorPage>
  )}
>
  <App />
</ErrorBoundary>
```

- **Fill:** `screen` (default) is at least as tall as the window. `region` fills the space its parent has left, so navigation stays.
- **Below a header:** set `--error-page-offset` on a parent to the header's height.
- **Pictures:** `crash`, `not-found`, `forbidden`, `offline`, `maintenance`.
- **Footer:** `ErrorPageDetails` stays closed at the bottom and does not move the message while there is room.
- **Boundary:** `resetKeys` clears the error when one of its values changes, such as the route.
